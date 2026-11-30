import { getServiceContent } from '@/server/services/cms';
import type { Metadata } from 'next';
import { pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { LeadForm } from '@/components/forms/LeadForm';
import { StockBikeField } from '@/components/forms/StockBikeField';
import { LeadPhotoUpload } from '@/components/forms/LeadPhotoUpload';
import { JumpForm } from '@/components/info/JumpForm';
import { Icon } from '@/components/ui/Icon';
import { BikeCard } from '@/components/bikes/BikeCard';
import { getPublicBikes } from '@/server/services/bikes';
import { valuationPrefill, type ValuationQuery } from '@/lib/valuation-prefill';
import '@/styles/pages/part-exchange.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/part-exchange', {
  title: 'Part-Exchange Your Motorbike',
  description: 'Get a free part-exchange valuation on your motorbike. Use it as the deposit on any bike in stock. Outstanding finance settled for you.',
});
}

export default async function PartExchangePage({ searchParams }: { searchParams: Promise<ValuationQuery & { bike?: string | string[] }> }) {
  const content = await getServiceContent("part-exchange");
  const { copy } = content;
  const [bikes, query] = await Promise.all([getPublicBikes(), searchParams]);
  const prefill = valuationPrefill(query);
  return (
    <div className="pg-part-exchange" style={{ display: 'contents' }}>


<section className="phero pxh">
<div className="slab" aria-hidden="true"></div>
<div className="wrap">
<div>
<div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Part-exchange</span></div>
<h1 className="disp">{copy.heroHeading} <em>{copy.heroAccent}</em></h1>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="ticks">
<span><Icon name="check" />{copy.valuationBenefit}</span>
<span><Icon name="check" />{copy.financeBenefit}</span>
<span><Icon name="check" />{copy.collectionBenefit}</span>
</div>
</div>
<JumpForm className="valbox" copy={[["pxr", "dr"], ["pxm", "dm"]]} target="details" condition={{ from: "pxc", name: "cond" }}>
<h3>{copy.quickValuationTitle}</h3>
<label className="sr" htmlFor="pxr">Registration</label>
<div className="plate"><span><i></i>UK</span><input id="pxr" defaultValue={prefill.registration} placeholder="ENTER REG" maxLength={8} /></div>
<div className="row">
<div className="sel"><label className="sr" htmlFor="pxm">Mileage</label><input id="pxm" defaultValue={prefill.mileage} placeholder="Mileage" inputMode="numeric" /></div>
<div className="sel"><label className="sr" htmlFor="pxc">Condition</label><select id="pxc" defaultValue={prefill.condition || "Condition"}><option>Condition</option><option>Excellent</option><option>Good</option><option>Fair</option><option>Needs work</option></select><Icon name="down" /></div>
</div>
<button className="btn btn-red">{copy.valuationButton} <Icon name="right" /></button>
<small>{copy.sellPrompt} <Link href="/sell-your-bike" style={{ textDecoration: 'underline', color: 'var(--ink)' }}>{copy.sellLink}</Link>.</small>
</JumpForm>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.processTag}</span><h2 className="disp">{copy.processHeading} <em>{copy.processAccent}</em></h2><p>{copy.processIntro}</p></div></div>
<ol className="how">
<li><span className="ic"><Icon name="search" /></span><h4><small>Step 01</small>{copy.registrationTitle}</h4><p>{copy.registrationDetails}</p></li>
<li><span className="ic"><Icon name="tag" /></span><h4><small>Step 02</small>{copy.offerTitle}</h4><p>{copy.offerDetails}</p></li>
<li><span className="ic"><Icon name="card" /></span><h4><small>Step 03</small>{copy.depositTitle}</h4><p>{copy.depositDetails}</p></li>
<li><span className="ic"><Icon name="truck" /></span><h4><small>Step 04</small>{copy.swapTitle}</h4><p>{copy.swapDetails}</p></li>
</ol>
</div>
</section>
<section className="sec paper">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.factorsTag}</span><h2 className="disp">{copy.factorsHeading} <em>{copy.factorsAccent}</em></h2><p>{copy.factorsIntro}</p></div></div>
<div className="affect">
<div><b>{copy.mileageTitle} <i className="hi">{copy.mileageImpact}</i></b><p>{copy.mileageDetails}</p></div>
<div><b>{copy.historyTitle} <i className="hi">{copy.historyImpact}</i></b><p>{copy.historyDetails}</p></div>
<div><b>{copy.conditionTitle} <i className="hi">{copy.conditionImpact}</i></b><p>{copy.conditionDetails}</p></div>
<div><b>{copy.demandTitle} <i>{copy.demandImpact}</i></b><p>{copy.demandDetails}</p></div>
<div><b>{copy.motTitle} <i>{copy.motImpact}</i></b><p>{copy.motDetails}</p></div>
<div><b>{copy.documentsTitle} <i>{copy.documentsImpact}</i></b><p>{copy.documentsDetails}</p></div>
<div><b>{copy.modificationsTitle} <i>{copy.modificationsImpact}</i></b><p>{copy.modificationsDetails}</p></div>
<div><b>{copy.seasonTitle} <i>{copy.seasonImpact}</i></b><p>{copy.seasonDetails}</p></div>
</div>
</div>
</section>
<section className="sec" id="details">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.valuationTag}</span><h2 className="disp">{copy.valuationHeading} <em>{copy.valuationAccent}</em></h2><p>{copy.valuationIntro}</p></div></div>
<div className="split">
<LeadForm
  type="part_exchange"
  className="form"
  success={
    <div className="formcard">
      <h2>{copy.confirmationHeading}</h2>
      <div className="success mt2">
        <Icon name="check" />{copy.confirmationMessage}</div>
      <Link href="/used-bikes" className="btn btn-ink mt2">{copy.confirmationLink}</Link>
    </div>
  }
>
<div className="formcard">
<h2>{copy.bikeFormTitle}</h2>
<div className="form mt2">
<div className="frow"><div className="fl"><label htmlFor="dr">Registration</label><div className="plate" style={{ height: '52px', border: '2px solid #d8b200' }}><span><i></i>UK</span><input id="dr" defaultValue={prefill.registration} placeholder="AB12 CDE" maxLength={8} /></div></div><div className="fl"><label htmlFor="dm">Mileage</label><input id="dm" defaultValue={prefill.mileage} placeholder="e.g. 8,500" inputMode="numeric" /></div></div>
<div className="frow three"><div className="fl"><label htmlFor="dsh">Service history</label><div className="sel"><select id="dsh"><option>Full dealer</option><option>Full, mixed</option><option>Part</option><option>None</option></select><Icon name="down" /></div></div><div className="fl"><label htmlFor="dk">Keys</label><div className="sel"><select id="dk"><option>2 keys</option><option>1 key</option></select><Icon name="down" /></div></div><div className="fl"><label htmlFor="dmot">MOT expiry</label><input id="dmot" placeholder="MM / YYYY" /></div></div>
</div>
</div>
<div className="formcard">
<h2>{copy.conditionFormTitle}</h2>
<p>{copy.conditionFormDetails}</p>
<div className="radios mt2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
{[
  ['Excellent', 'Like new. No marks, tyres good.'],
  ['Good', 'Light marks for its age. Rides well.'],
  ['Fair', 'Scuffs or dents. Some parts worn.'],
  ['Needs work', 'Faults, damage or a non-runner.'],
].map(([condition, description]) => {
  const selected = condition === (prefill.condition || 'Good');
  return <label key={condition} className={selected ? 'rcard on' : 'rcard'}>
    <input type="radio" name="cond" value={condition} defaultChecked={selected} />
    <span className="dot"></span><span><b>{condition}</b><small>{description}</small></span>
  </label>;
})}
</div>
<div className="fl mt2"><label htmlFor="dn">Anything we should know? (optional)</label><textarea id="dn" placeholder="Damage, faults, modifications, recent work..."></textarea></div>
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
<div className="frow"><div className="fl"><label htmlFor="dnm">Name</label><input id="dnm" placeholder="Your name" /></div><div className="fl"><label htmlFor="dmb">Mobile</label><input id="dmb" placeholder="07..." /></div></div>
<div className="frow"><div className="fl"><label htmlFor="dem">Email</label><input id="dem" type="email" placeholder="you@example.com" /></div><div className="fl"><label htmlFor="dpc">Postcode</label><input id="dpc" placeholder="e.g. M1 1AA" style={{ textTransform: 'uppercase' }} /></div></div>
<StockBikeField bikes={bikes} requestedSlug={query.bike} id="dwant" />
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
<section className="sec dark">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.stockTag}</span><h2 className="disp">{copy.stockHeading} <em>{copy.stockAccent}</em></h2><p>{copy.stockIntro}</p></div><Link href="/used-bikes" className="btn btn-red">{copy.stockCountLinkPrefix} {bikes.length} {bikes.length === 1 ? 'bike' : 'bikes'} <Icon name="right" /></Link></div>
<div className="stock">
{bikes.slice(0, 3).map((b) => (
  <BikeCard key={b.slug} bike={b} />
))}
</div>
<p className="rep" style={{ marginTop: '20px' }}>Monthly figures are an example over 48 months, £0 deposit, 19.9% APR representative. Finance subject to status and affordability.</p>
</div>
</section>
<section className="sec paper">
<div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.8fr) minmax(0,1.2fr)', gap: '50px' }} id="faqgrid">
<div><span className="sh"><span className="tag">{copy.faqTag}</span></span><h2 className="disp" style={{ fontSize: '64px', marginTop: '12px' }}>{copy.faqHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.faqAccent}</em></h2><p className="muted" style={{ marginTop: '12px', fontSize: '17px' }}>{copy.faqIntro}</p><Link href="/faq" className="btn btn-ink mt2">{copy.faqLink} <Icon name="right" /></Link></div>
<FaqList section="part-exchange" openFirst />
</div>
</section>

    </div>
  );
}
