import { Fragment } from 'react';
import { safeContentLink } from '@/lib/blog';
import { telHref } from '@/lib/cms';
import { reviewRatingWord, ServiceReviewSummary, ServiceReviews } from '@/components/cms/ServiceReviews';
import { getServiceContent } from '@/server/services/cms';
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getBusiness, pageMetadata } from '@/server/services/cms';
import { getPublicBikes } from '@/server/services/bikes';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import '@/styles/pages/about.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/about', {
  title: 'About GearUp Motorcycles · Independent used bike dealer',
  description: 'A small independent dealer. Every bike hand-picked, prepped in our own workshop and sold UK-wide with delivery and warranty.',
});
}

export default async function AboutPage() {
  const content = await getServiceContent("about");
  const { copy } = content;
  const biz = await getBusiness();
  const addr = biz.address.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const addrMain = addr[0] ?? 'Leeds, West Yorkshire';
  const addrRest = addr.slice(1).join(', ') || 'Viewings by appointment';
  const inStock = (await getPublicBikes()).length;
  return (
    <div className="pg-about" style={{ display: 'contents' }}>


<section className="phero ab-hero">
<div className="bgimg" aria-hidden="true"><img src="/assets/images/lifestyle/rider-street.webp" alt="" /></div>
<div className="wrap">
<div>
<div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>About us</span></div>
<h1 className="disp">{copy.heroHeading} <em>{copy.heroAccent}</em></h1>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="ctas"><Link href="/used-bikes" className="btn btn-red">{copy.stockLinkBeforeCount} {inStock} {copy.stockLinkAfterCount} <Icon name="right" /></Link><a href="#reviews" className="btn btn-ghost">{copy.reviewsButton}</a></div>
<span className="stamp">{copy.heroStamp}</span>
</div>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="story">
<div>
<div className="sh" style={{ marginBottom: '6px' }}><div><span className="tag">{copy.storyTag}</span><h2 className="disp">{copy.storyHeading} <em>{copy.storyAccent}</em> {copy.storyHeadingEnd}</h2></div></div>
<div className="prose">
<p>{copy.storyOpening}</p>
<p>{copy.stockParagraph}</p>
<p>{copy.recordsParagraph}</p>
<p>{copy.deliveryParagraph}</p>
</div>
<div className="sig"><span className="av">{copy.signatureInitials}</span><span><b>{copy.signatureLabel}</b></span></div>
</div>
<div className="collage">
<img className="c1" src="/assets/images/lifestyle/mechanic-engine.webp" alt="Mechanic working on a motorbike engine" />
<img src="/assets/images/lifestyle/workshop-tools.webp" alt="Workshop tools laid out on a bench" />
<img src="/assets/images/lifestyle/workshop-sparks.webp" alt="Sparks flying in the workshop" />
<div className="lbl"><small>{copy.photoCaption}</small><b>{copy.photoHeading}</b></div>
</div>
</div>
<div className="numbers">
<div><b>{inStock}</b><small>{copy.stockFactLabel}<span>{copy.stockFactDetails}</span></small></div>
<div><b>120</b><small>{copy.inspectionFactLabel}<span>{copy.inspectionFactDetails}</span></small></div>
<div><b>{copy.warrantyFactDuration}</b><small>{copy.warrantyFactLabel}<span>{copy.warrantyFactDetails}</span></small></div>
<div><b>{biz.trustpilot.rating}</b><small>{copy.ratingFactLabel}<span>Rated {reviewRatingWord(biz.trustpilot.rating)} from {biz.trustpilot.count} reviews</span></small></div>
</div>
</div>
</section>
<section className="sec paper">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.promisesTag}</span><h2 className="disp">{copy.promisesHeading} <em>{copy.promisesAccent}</em></h2><p>{copy.promisesIntro}</p></div><Link href="/warranty" className="btn btn-ink">{copy.warrantyLink} <Icon name="right" /></Link></div>
<div className="grid3 promises">
<div className="icard"><div className="ic red"><Icon name="search" /></div><h3>{copy.stockPromiseTitle}</h3><p>{copy.stockPromiseDetails}</p></div>
<div className="icard"><div className="ic red"><Icon name="wrench" /></div><h3>{copy.preparationPromiseTitle}</h3><p>{copy.preparationPromiseDetails}</p></div>
<div className="icard"><div className="ic red"><Icon name="shield" /></div><h3>{copy.warrantyPromiseTitle}</h3><p>{copy.warrantyPromiseDetails}</p></div>
<div className="icard"><div className="ic"><Icon name="doc" /></div><h3>{copy.historyPromiseTitle}</h3><p>{copy.historyPromiseDetails}</p></div>
<div className="icard"><div className="ic"><Icon name="truck" /></div><h3>{copy.deliveryPromiseTitle}</h3><p>{copy.deliveryPromiseDetails}<br /><Link href="/contact" className="lnk">{copy.deliveryPromiseLink} <Icon name="right" /></Link></p></div>
<div className="icard"><div className="ic"><Icon name="left" /></div><h3>{copy.returnsPromiseTitle}</h3><p>{copy.returnsPromiseDetails}</p></div>
</div>
</div>
</section>
<section className="insp-band">
<div className="ib-img"><img src="/assets/images/lifestyle/workshop-stand.webp" alt="Motorbike on a workshop stand" /><div className="big"><b>120</b><small>{copy.preparationPhotoCaption}</small></div></div>
<div className="ib-body">
<span className="sh" style={{ margin: 0 }}><span className="tag">{copy.preparationTag}</span></span>
<h2 className="disp" style={{ fontSize: '60px', marginTop: '12px' }}>{copy.preparationHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.preparationAccent}</em></h2>
<p className="muted" style={{ marginTop: '12px', fontSize: '17px' }}>{copy.preparationIntro}</p>
<ol className="prep-steps">
<li><span><b>{copy.historyStepTitle}</b><span>{copy.historyStepDetails}</span></span></li>
<li><span><b>{copy.inspectionStepTitle}</b><span>{copy.inspectionStepDetails}</span></span></li>
<li><span><b>{copy.serviceStepTitle}</b><span>{copy.serviceStepDetails}</span></span></li>
<li><span><b>{copy.valetStepTitle}</b><span>{copy.valetStepDetails}</span></span></li>
</ol>
<Link href="/warranty#inspection" className="lnk mt2">{copy.inspectionLink} <Icon name="right" /></Link>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.teamTag}</span><h2 className="disp">{copy.teamHeading} <em>{copy.teamAccent}</em></h2><p>{copy.teamIntro}</p></div><Link href="/contact" className="lnk">{copy.teamContactLink} <Icon name="right" /></Link></div>
<div className="team">
<div className="member"><span className="av">{copy.ownerInitials}</span><div><b>{copy.ownerTitle}</b><small>{copy.ownerRole}</small><p>{copy.ownerBio}</p></div></div>
<div className="member"><span className="av">{copy.salesInitials}</span><div><b>{copy.salesTitle}</b><small>{copy.salesRole}</small><p>{copy.salesBio}</p></div></div>
<div className="member"><span className="av">{copy.technicianInitials}</span><div><b>{copy.technicianTitle}</b><small>{copy.technicianRole}</small><p>{copy.technicianBio}</p></div></div>
<div className="member"><span className="av">{copy.driverInitials}</span><div><b>{copy.driverTitle}</b><small>{copy.driverRole}</small><p>{copy.driverBio}</p></div></div>
</div>
</div>
</section>
<section className="sec paper" id="reviews">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.reviewsTag}</span><h2 className="disp">{copy.reviewsHeading} <em>{copy.reviewsAccent}</em></h2>
<ServiceReviewSummary trustpilot={biz.trustpilot} /></div>
{biz.trustpilot.url && safeContentLink(biz.trustpilot.url) && <a href={biz.trustpilot.url} className="btn btn-ink">All {biz.trustpilot.count} reviews on Trustpilot <Icon name="right" /></a>}</div>
<ServiceReviews />
</div>
</section>
<section className="sec dark">
<div className="wrap">
<div className="visit">
<div>
<div className="sh" style={{ marginBottom: 0 }}><div><span className="tag">{copy.visitTag}</span><h2 className="disp">{copy.visitHeading} <em>{copy.visitAccent}</em></h2><p>{copy.visitIntro}</p></div></div>
<div className="addr"><Icon name="pin" /><span><b style={{ color: '#fff' }}>{copy.showroomName}</b><br />{addrMain}, {addrRest}</span></div>
<div className="hrs">{biz.hours.map(([day, time]) => <Fragment key={day}><b>{day}</b><span>{time}</span></Fragment>)}</div>
<div className="ctas"><Link href="/contact" className="btn btn-red"><Icon name="cal" />{copy.viewingButton}</Link><a href={telHref(biz.phone)} className="btn btn-ghost"><Icon name="phone" />{biz.phone}</a></div>
</div>
<Link href="/contact" className="dt"><img src="/assets/images/lifestyle/bikes-outside-cafe.webp" alt="Motorbikes parked outside a cafe" /><h3>{copy.mapCardHeading}<br />{copy.mapCardHeadingEnd}</h3><p>{copy.mapCardDetails}</p><span className="btn btn-white">{copy.mapLink} <Icon name="right" /></span></Link>
</div>
</div>
</section>

    </div>
  );
}
