import type { Metadata } from 'next';
import Link from 'next/link';
import { getServiceContent, pageMetadata } from '@/server/services/cms';
import { getPublicBikes } from '@/server/services/bikes';
import { LeadForm } from '@/components/forms/LeadForm';
import { StockBikeField } from '@/components/forms/StockBikeField';
import { LeadPhotoUpload } from '@/components/forms/LeadPhotoUpload';
import { PxBikeDetails } from '@/components/forms/PxBikeDetails';
import { Icon } from '@/components/ui/Icon';
import { bikeName } from '@/lib/bikes';
import { gbp } from '@/lib/format';
import { valuationPrefill, type ValuationQuery } from '@/lib/valuation-prefill';
import '@/styles/pages/part-exchange.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/part-exchange/valuation', {
    title: 'Part-Exchange Valuation · Tell us about your bike',
    description: 'Get a firm part-exchange valuation. Enter your registration and we fill in your bike’s details, or add them yourself.',
  });
}

function Choice({ name, question, options }: { name: string; question: string; options: [value: string, hint: string][] }) {
  return (
    <div className="px-q" data-q={question}>
      <span className="qlbl">{question}</span>
      <div className="radios px-choice">
        {options.map(([value, hint], i) => (
          <label key={value} className={i === 0 ? 'rcard on' : 'rcard'}>
            <input type="radio" name={name} value={value} defaultChecked={i === 0} />
            <span className="dot"></span>
            <span><b>{value}</b>{hint && <small>{hint}</small>}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/**
 * The full part-exchange valuation on its own page (Rahim, 9 Dec). Reached from "Value my bike" on the
 * part-exchange and home pages, and from "Part-ex my bike" on a listing (?bike= prefills the bike they want).
 */
export default async function PartExchangeValuationPage({ searchParams }: { searchParams: Promise<ValuationQuery & { bike?: string | string[] }> }) {
  const { copy } = await getServiceContent('part-exchange');
  const [bikes, query] = await Promise.all([getPublicBikes(), searchParams]);
  const prefill = valuationPrefill(query);
  const wantedSlug = Array.isArray(query.bike) ? query.bike[0] : query.bike;
  const wanted = bikes.find((b) => b.slug === wantedSlug && b.status === 'available');

  return (
    <div className="pg-part-exchange pg-px-valuation" style={{ display: 'contents' }}>
      <section className="sec px-val-top">
        <div className="wrap">
          <div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><Link href="/part-exchange">Part-exchange</Link><span className="s">/</span><span>Valuation</span></div>
          <div className="sh"><div><span className="tag">{copy.valuationTag}</span><h1 className="disp">{copy.valuationHeading} <em>{copy.valuationAccent}</em></h1><p>{copy.valuationIntro}</p></div></div>
          {wanted && (
            <div className="px-wanted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={wanted.image} alt="" />
              <div>
                <small>Part-exchange towards</small>
                <b>{bikeName(wanted)}</b>
                <span>{gbp(wanted.price)} cash price</span>
              </div>
              <Link href={`/used-bikes/${wanted.slug}`} className="lnk">View bike <Icon name="right" /></Link>
            </div>
          )}
          <div className="split" id="details">
            <LeadForm
              type="part_exchange"
              className="form"
              success={
                <div className="formcard">
                  <h2>{copy.confirmationHeading}</h2>
                  <div className="success mt2"><Icon name="check" />{copy.confirmationMessage}</div>
                  <Link href="/used-bikes" className="btn btn-ink mt2">{copy.confirmationLink}</Link>
                </div>
              }
            >
              <div className="formcard">
                <h2>{copy.bikeFormTitle}</h2>
                <PxBikeDetails registration={prefill.registration} mileage={prefill.mileage} />
                <div className="form mt2">
                  <div className="frow three">
                    <div className="fl"><label htmlFor="dsh">Service history</label><div className="sel"><select id="dsh"><option>Full dealer</option><option>Full, mixed</option><option>Part</option><option>None</option></select><Icon name="down" /></div></div>
                    <div className="fl"><label htmlFor="dk">Keys</label><div className="sel"><select id="dk"><option>2 keys</option><option>1 key</option></select><Icon name="down" /></div></div>
                    <div className="fl"><label htmlFor="dmot">MOT expiry</label><input id="dmot" placeholder="MM / YYYY" /></div>
                  </div>
                  <div className="frow">
                    <div className="fl"><label htmlFor="down">Number of previous owners</label><div className="sel"><select id="down"><option>1</option><option>2</option><option>3</option><option>4 or more</option><option>Not sure</option></select><Icon name="down" /></div></div>
                    <div className="fl"><label htmlFor="dhow">How long have you owned it?</label><div className="sel"><select id="dhow"><option>Less than 1 year</option><option>1 to 3 years</option><option>3 to 5 years</option><option>More than 5 years</option></select><Icon name="down" /></div></div>
                  </div>
                </div>
              </div>

              <div className="formcard">
                <h2>History and paperwork</h2>
                <div className="form mt2 px-qs">
                  <Choice name="pxv5" question="Is the V5C logbook in your name?" options={[['Yes', ''], ['No', ''], ['Applied for', '']]} />
                  <Choice name="pxacc" question="Has it ever been in an accident or written off?" options={[['No', ''], ['Yes, repaired', ''], ['Written off (Cat N or S)', ''], ['Not sure', '']]} />
                  <Choice name="pxfault" question="Any warning lights or mechanical faults?" options={[['No', ''], ['Yes', 'Tell us below']]} />
                  <Choice name="pxmod" question="Has it been modified?" options={[['Standard', ''], ['Some changes', 'e.g. exhaust, screen'], ['Heavily modified', '']]} />
                </div>
              </div>

              <div className="formcard">
                <h2>{copy.conditionFormTitle}</h2>
                <p>{copy.conditionFormDetails}</p>
                <div className="radios mt2" data-q="Overall condition" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
                  {[
                    ['Excellent', 'Like new. No marks, tyres good.'],
                    ['Good', 'Light marks for its age. Rides well.'],
                    ['Fair', 'Scuffs or dents. Some parts worn.'],
                    ['Needs work', 'Faults, damage or a non-runner.'],
                  ].map(([condition, description]) => {
                    const selected = condition === (prefill.condition || 'Good');
                    return (
                      <label key={condition} className={selected ? 'rcard on' : 'rcard'}>
                        <input type="radio" name="cond" value={condition} defaultChecked={selected} />
                        <span className="dot"></span><span><b>{condition}</b><small>{description}</small></span>
                      </label>
                    );
                  })}
                </div>
                <div className="form mt2">
                  <div className="fl"><label htmlFor="dtyre">Tyres</label><div className="sel"><select id="dtyre"><option>Plenty of tread</option><option>Half worn</option><option>Need replacing soon</option></select><Icon name="down" /></div></div>
                  <div className="fl"><label htmlFor="dn">Anything we should know? (optional)</label><textarea id="dn" placeholder="Damage, faults, modifications, recent work, extras such as luggage..."></textarea></div>
                </div>
              </div>

              <div className="formcard">
                <h2>{copy.photosFormTitle}</h2>
                <p>{copy.photosFormDetails}</p>
                <LeadPhotoUpload />
              </div>

              <div className="formcard">
                <h2>{copy.financeFormTitle}</h2>
                <p>{copy.financeFormDetails}</p>
                <div className="radios mt2">
                  <label className="rcard on"><input type="radio" name="ofin" defaultChecked /><span className="dot"></span><span><b>No finance</b><small>The bike is fully mine</small></span></label>
                  <label className="rcard"><input type="radio" name="ofin" /><span className="dot"></span><span><b>Yes, some owed</b><small>We settle it for you</small></span></label>
                  <label className="rcard"><input type="radio" name="ofin" /><span className="dot"></span><span><b>Not sure</b><small>We can check</small></span></label>
                </div>
                <div className="frow mt2"><div className="fl"><label htmlFor="dfl">Lender (optional)</label><input id="dfl" placeholder="Finance company" /></div><div className="fl"><label htmlFor="dfs">Settlement figure (optional)</label><input id="dfs" placeholder="£" inputMode="numeric" /><small>Ask your lender for this. It is valid for a set number of days.</small></div></div>
              </div>

              <div className="formcard">
                <h2>{copy.contactFormTitle}</h2>
                <div className="form mt2">
                  <StockBikeField bikes={bikes} requestedSlug={query.bike} id="dwant" />
                  <div className="frow"><div className="fl"><label htmlFor="dnm">Name</label><input id="dnm" placeholder="Your name" /></div><div className="fl"><label htmlFor="dmb">Mobile</label><input id="dmb" placeholder="07..." /></div></div>
                  <div className="frow"><div className="fl"><label htmlFor="dem">Email</label><input id="dem" type="email" placeholder="you@example.com" /></div><div className="fl"><label htmlFor="dpc">Postcode</label><input id="dpc" placeholder="e.g. M1 1AA" style={{ textTransform: 'uppercase' }} /></div></div>
                  <label className="chk"><input type="checkbox" defaultChecked />Text me the valuation and any updates.</label>
                  <button className="btn btn-red" type="submit">{copy.submitButton} <Icon name="right" /></button>
                </div>
              </div>
            </LeadForm>
            <aside className="stick">
              <div className="pxsum">
                <h3>{copy.illustrationTitle}</h3>
                <dl>
                  <dt>Your next bike</dt><dd>£6,495</dd>
                  <dt>Part-ex value</dt><dd className="neg">−£2,400</dd>
                  <dt>Finance settled for you</dt><dd>+£600</dd>
                  <dt className="tot">Left to pay</dt><dd>£4,695</dd>
                </dl>
                <p>{copy.illustrationDetails}</p>
              </div>
              <div className="icard mt1"><div className="h4" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><span style={{ color: 'var(--red)' }} className="icwrap"><Icon name="doc" /></span>{copy.collectionTitle}</div><ul className="clist mt1" style={{ fontSize: '15px' }}><li><Icon name="check" />{copy.logbookItem}</li><li><Icon name="check" />{copy.keysItem}</li><li><Icon name="check" />{copy.serviceRecordItem}</li><li><Icon name="check" />{copy.idItem}</li></ul></div>
              <div className="icard mt1"><div className="h4" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><span style={{ color: 'var(--red)' }} className="icwrap"><Icon name="card" /></span>{copy.balanceTitle}</div><p style={{ fontSize: '15px' }}>{copy.balanceDetails}</p><Link href="/finance" className="lnk mt1">{copy.financeLink} <Icon name="right" /></Link></div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
