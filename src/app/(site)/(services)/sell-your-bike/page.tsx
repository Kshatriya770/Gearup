import { ServiceReviewSummary, ServiceReviews } from '@/components/cms/ServiceReviews';
import { getServiceContent } from '@/server/services/cms';
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getBusiness, pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { LeadForm } from '@/components/forms/LeadForm';
import { LeadPhotoUpload } from '@/components/forms/LeadPhotoUpload';
import { valuationPrefill, type ValuationQuery } from '@/lib/valuation-prefill';
import { Icon } from '@/components/ui/Icon';
import '@/styles/pages/sell-your-bike.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/sell-your-bike', {
  title: 'Sell Your Motorbike',
  description: 'Sell your motorbike to GearUp. Free valuation, we inspect it, pay you by bank transfer and can collect from your door. Outstanding finance settled.',
});
}

export default async function SellYourBikePage({ searchParams }: { searchParams: Promise<ValuationQuery> }) {
  const content = await getServiceContent("sell-your-bike");
  const { copy } = content;
  const biz = await getBusiness();
  const prefill = valuationPrefill(await searchParams);
  return (
    <div className="pg-sell-your-bike" style={{ display: 'contents' }}>


<section className="phero sxh">
<div className="slab" aria-hidden="true"></div>
<div className="wrap">
<div>
<div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Sell your bike</span></div>
<h1 className="disp">{copy.heroHeading} <em>{copy.heroAccent}</em></h1>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="mini">
<div><b>{copy.valuationFact}</b><small>{copy.valuationCaption}</small></div>
<div><b>{copy.transferFact}</b><small>{copy.transferCaption}</small></div>
<div><b>{copy.collectionFact}</b><small>{copy.collectionCaption}</small></div>
</div>
</div>
<LeadForm
  type="sell_bike"
  className="valbox"
  id="value"
  success={
    <>
      <h3>{copy.confirmationHeading}</h3>
      <div className="success mt1">
        <Icon name="check" />{copy.confirmationMessage}</div>
    </>
  }
>
<h3>{copy.valuationFormTitle}</h3>
<label className="sr" htmlFor="sxr">Registration</label>
<div className="plate"><span><i></i>UK</span><input id="sxr" defaultValue={prefill.registration} placeholder="ENTER REG" maxLength={8} /></div>
<div className="row">
<div className="sel"><label className="sr" htmlFor="sxm">Mileage</label><input id="sxm" defaultValue={prefill.mileage} placeholder="Mileage" inputMode="numeric" /></div>
<div className="sel"><label className="sr" htmlFor="sxc">Condition</label><select id="sxc" defaultValue={prefill.condition || "Condition"}><option>Condition</option><option>Excellent</option><option>Good</option><option>Fair</option><option>Needs work</option></select><Icon name="down" /></div>
</div>
<div className="row">
<div className="sel"><label className="sr" htmlFor="sxp">Postcode</label><input id="sxp" placeholder="Postcode" style={{ textTransform: 'uppercase' }} /></div>
<div className="sel"><label className="sr" htmlFor="sxf">Finance</label><select id="sxf"><option>Finance owed?</option><option>No finance</option><option>Yes, some owed</option></select><Icon name="down" /></div>
</div>
<div className="row">
<div className="sel"><label className="sr" htmlFor="sxn">Your name</label><input id="sxn" placeholder="Your name" autoComplete="name" /></div>
<div className="sel"><label className="sr" htmlFor="sxt">Mobile</label><input id="sxt" type="tel" placeholder="Mobile" autoComplete="tel" /></div>
</div>
<div className="sell-photo-field"><LeadPhotoUpload /></div>
<button className="btn btn-red">{copy.submitButton} <Icon name="right" /></button>
<small>{copy.partExchangePrompt} <Link href="/part-exchange" style={{ textDecoration: 'underline', color: 'var(--ink)' }}>{copy.partExchangeLink}</Link>.</small>
</LeadForm>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.processTag}</span><h2 className="disp">{copy.processHeading} <em>{copy.processAccent}</em></h2><p>{copy.processIntro}</p></div></div>
<ol className="how">
<li><span className="ic"><Icon name="tag" /></span><h4><small>Step 01</small>{copy.valuationTitle}</h4><p>{copy.valuationDetails}</p></li>
<li><span className="ic"><Icon name="wrench" /></span><h4><small>Step 02</small>{copy.inspectionTitle}</h4><p>{copy.inspectionDetails}</p></li>
<li><span className="ic"><Icon name="card" /></span><h4><small>Step 03</small>{copy.paymentTitle}</h4><p>{copy.paymentDetails}</p></li>
<li><span className="ic"><Icon name="truck" /></span><h4><small>Step 04</small>{copy.collectionTitle}</h4><p>{copy.collectionDetails}</p></li>
</ol>
</div>
</section>
<section className="sec paper">
<div className="wrap buy">
<div className="ph"><img src="/assets/images/lifestyle/bike-quiet-road.webp" alt="Motorbike parked on a quiet road" /><div className="big"><b>{copy.buyingPhotoHeading}</b><small>{copy.buyingPhotoCaption}</small></div></div>
<div>
<div className="sh" style={{ marginBottom: 0 }}><div><span className="tag">{copy.buyingTag}</span><h2 className="disp">{copy.buyingHeading} <em>{copy.buyingAccent}</em></h2><p>{copy.buyingIntro}</p></div></div>
<div className="wtypes">
<a href="#value"><img src="/assets/images/cutouts/kawasaki-ninja-zx6r.webp" alt="" /><b>{copy.sportsbikeLabel}</b></a>
<a href="#value"><img src="/assets/images/cutouts/kawasaki-z900.webp" alt="" /><b>{copy.nakedLabel}</b></a>
<a href="#value"><img src="/assets/images/cutouts/bmw-r1250gs.webp" alt="" /><b>{copy.adventureLabel}</b></a>
<a href="#value"><img src="/assets/images/cutouts/harley-davidson-iron-883.webp" alt="" /><b>{copy.cruiserLabel}</b></a>
<a href="#value"><img src="/assets/images/cutouts/triumph-bonneville.webp" alt="" /><b>{copy.classicLabel}</b></a>
<a href="#value"><img src="/assets/images/cutouts/honda-forza.webp" alt="" /><b>{copy.scooterLabel}</b></a>
</div>
<ul className="clist cols mt2">
<li><Icon name="check" />{copy.makesItem}</li>
<li><Icon name="check" />{copy.capacityItem}</li>
<li><Icon name="check" />{copy.financeItem}</li>
<li><Icon name="check" />{copy.highMileageItem}</li>
<li><Icon name="check" />{copy.projectsItem}</li>
<li><Icon name="check" />{copy.modifiedItem}</li>
</ul>
<p className="notbuy"><b>{copy.exclusionsHeading}</b> {copy.exclusionsDetails}</p>
</div>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.comparisonTag}</span><h2 className="disp">{copy.comparisonHeading} <em>{copy.comparisonAccent}</em></h2><p>{copy.comparisonIntro}</p></div><a href="#value" className="btn btn-red">{copy.valuationLink} <Icon name="right" /></a></div>
<div style={{ overflowX: 'auto' }}><table className="compare"><thead><tr><th>{copy.featureColumn}</th><th className="us">{copy.dealerColumn}</th><th>{copy.privateColumn}</th></tr></thead><tbody>
<tr><td>{copy.valuationFeature}</td><td className="us"><Icon name="check" className="i y" /></td><td>{copy.valuationPrivate}</td></tr>
<tr><td>{copy.advertsFeature}</td><td className="us"><Icon name="check" className="i y" /></td><td><Icon name="x" className="i n" /></td></tr>
<tr><td>{copy.ridersFeature}</td><td className="us"><Icon name="check" className="i y" /></td><td><Icon name="x" className="i n" /></td></tr>
<tr><td>{copy.financeFeature}</td><td className="us"><Icon name="check" className="i y" /></td><td><Icon name="x" className="i n" /></td></tr>
<tr><td>{copy.paymentFeature}</td><td className="us"><Icon name="check" className="i y" /></td><td>{copy.paymentPrivate}</td></tr>
<tr><td>{copy.collectionFeature}</td><td className="us"><Icon name="check" className="i y" /></td><td><Icon name="x" className="i n" /></td></tr>
<tr><td>{copy.paperworkFeature}</td><td className="us"><Icon name="check" className="i y" /></td><td>{copy.paperworkPrivate}</td></tr>
<tr><td>{copy.timeFeature}</td><td className="us"><b>{copy.timeDealer}</b></td><td>{copy.timePrivate}</td></tr>
</tbody></table></div>
</div>
</section>
<section className="sec dark">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.reviewsTag}</span><h2 className="disp">{copy.reviewsHeading} <em>{copy.reviewsAccent}</em></h2>
<ServiceReviewSummary trustpilot={biz.trustpilot} /></div>
<Link href="/about#reviews" className="lnk" style={{ color: '#fff' }}>{copy.reviewsLink} <Icon name="right" /></Link></div>
<ServiceReviews />
</div>
</section>
<section className="sec">
<div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.8fr) minmax(0,1.2fr)', gap: '50px' }} id="faqgrid">
<div><span className="sh"><span className="tag">{copy.faqTag}</span></span><h2 className="disp" style={{ fontSize: '64px', marginTop: '12px' }}>{copy.faqHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.faqAccent}</em></h2><p className="muted" style={{ marginTop: '12px', fontSize: '17px' }}>{copy.faqIntro}</p><Link href="/contact" className="btn btn-ink mt2">{copy.contactLink} <Icon name="right" /></Link></div>
<FaqList section="sell-your-bike" openFirst />
</div>
</section>

    </div>
  );
}
