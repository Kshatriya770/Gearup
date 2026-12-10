import { getServiceContent } from '@/server/services/cms';
import type { Metadata } from 'next';
import { pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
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
<p className="lede pxh-best">{copy.bestPrices}</p>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="ticks">
<span><Icon name="check" />{copy.valuationBenefit}</span>
<span><Icon name="check" />{copy.financeBenefit}</span>
<span><Icon name="check" />{copy.collectionBenefit}</span>
</div>
</div>
<form className="valbox" action="/part-exchange/valuation" method="get">
<h3>{copy.quickValuationTitle}</h3>
<label className="sr" htmlFor="pxr">Registration</label>
<div className="plate"><span><i></i>UK</span><input id="pxr" name="registration" defaultValue={prefill.registration} placeholder="ENTER REG" maxLength={8} /></div>
<div className="row">
<div className="sel"><label className="sr" htmlFor="pxm">Mileage</label><input id="pxm" name="mileage" defaultValue={prefill.mileage} placeholder="Mileage" inputMode="numeric" /></div>
<div className="sel"><label className="sr" htmlFor="pxc">Condition</label><select id="pxc" name="condition" defaultValue={prefill.condition || ""}><option value="">Condition</option><option>Excellent</option><option>Good</option><option>Fair</option><option>Needs work</option></select><Icon name="down" /></div>
</div>
<button className="btn btn-red">{copy.valuationButton} <Icon name="right" /></button>
<small>{copy.sellPrompt} <Link href="/sell-your-bike" style={{ textDecoration: 'underline', color: 'var(--ink)' }}>{copy.sellLink}</Link>. <Link href="/part-exchange/valuation" style={{ textDecoration: 'underline', color: 'var(--ink)' }}>No registration?</Link></small>
</form>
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
<div className="px-cta">
<div className="px-cta-text"><span className="tag">{copy.valuationTag}</span><h2 className="disp">{copy.valuationHeading} <em>{copy.valuationAccent}</em></h2><p>{copy.valuationIntro}</p>
<Link href={`/part-exchange/valuation${query.bike ? `?bike=${encodeURIComponent(String(query.bike))}` : ''}`} className="btn btn-red">Start my valuation <Icon name="right" /></Link></div>
{/* eslint-disable-next-line @next/next/no-img-element */}
<img className="px-cta-bike" src="/assets/images/cutouts/kawasaki-z900.webp" alt="" loading="lazy" />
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
