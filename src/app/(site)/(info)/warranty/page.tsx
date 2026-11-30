import { getServiceContent } from '@/server/services/cms';
import type { Metadata } from 'next';
import { pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { BikeCard } from '@/components/bikes/BikeCard';
import { getPublicBikes } from '@/server/services/bikes';
import '@/styles/pages/warranty.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/warranty', {
  title: 'Warranty and 120-Point Inspection',
  description: 'Explore warranty information and our workshop checklist. Ask about the preparation records and cover available for your bike.',
});
}

export default async function WarrantyPage() {
  const content = await getServiceContent("warranty");
  const { copy } = content;
  const bikes = await getPublicBikes();
  const demo = bikes.find((b) => b.badge?.kind === 'warranty') ?? bikes[0];
  return (
    <div className="pg-warranty" style={{ display: 'contents' }}>


<section className="phero">
<div className="slab" aria-hidden="true"></div>
<div className="wrap">
<div>
<div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Warranty &amp; inspection</span></div>
<h1 className="disp">{copy.heroHeading} <em>{copy.heroAccent}</em></h1>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="ctas">
<a href="#inspection" className="btn btn-red">{copy.inspectionButton} <Icon name="right" /></a>
<a href="#claim" className="btn btn-ghost">{copy.claimButton}</a>
</div>
</div>
<div className="pbox"><b>{copy.standardDuration}</b><small>{copy.standardCaption}</small></div>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.levelsTag}</span><h2 className="disp">{copy.levelsHeading} <em>{copy.levelsAccent}</em></h2><p>{copy.levelsIntro}</p></div><Link href="/used-bikes" className="btn btn-ink">{copy.stockLink} <Icon name="right" /></Link></div>
<div className="tiers">
<div className="tier std"><span className="n">{copy.standardTerm}</span><span className="u">{copy.standardUnit}</span><span className="who">{copy.standardEligibility}</span><p>{copy.standardDetails}</p><div className="ft">{copy.standardPriceLabel}</div></div>
<div className="tier"><span className="n">{copy.shortTerm}</span><span className="u">{copy.shortUnit}</span><span className="who r">{copy.shortEligibility}</span><p>{copy.shortDetails}</p><div className="ft">{copy.shortPriceLabel}</div></div>
<div className="tier"><span className="n">{copy.mediumTerm}</span><span className="u">{copy.mediumUnit}</span><span className="who r">{copy.mediumEligibility}</span><p>{copy.mediumDetails}</p><div className="ft">{copy.mediumPriceLabel}</div></div>
<div className="tier"><span className="n">{copy.annualTerm}</span><span className="u">{copy.annualUnit}</span><span className="who r">{copy.annualEligibility}</span><p>{copy.annualDetails}</p><div className="ft">{copy.annualPriceLabel}</div></div>
<div className="tier"><span className="n">{copy.extendedTerm}</span><span className="u">{copy.extendedUnit}</span><span className="who r">{copy.extendedEligibility}</span><p>{copy.extendedDetails}</p><div className="ft">{copy.extendedPriceLabel}</div></div>
</div>
<p className="muted" style={{ fontSize: '13px', marginTop: '16px' }}>{copy.extensionNote}</p>
</div>
</section>
<section className="sec paper">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.coverTag}</span><h2 className="disp">{copy.coverHeading} <em>{copy.coverAccent}</em></h2><p>{copy.coverIntro}</p></div></div>
<div className="cov">
<div className="icard" style={{ borderTop: '4px solid var(--red)' }}>
<h3 className="h3"><span className="ic red" style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--red)', color: '#fff', clipPath: 'polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)' }}><Icon name="check" /></span>{copy.coveredTitle}</h3>
<ul className="clist cols">
<li><Icon name="check" />{copy.engineItem}</li>
<li><Icon name="check" />{copy.gearboxItem}</li>
<li><Icon name="check" />{copy.clutchItem}</li>
<li><Icon name="check" />{copy.driveItem}</li>
<li><Icon name="check" />{copy.fuelItem}</li>
<li><Icon name="check" />{copy.coolingItem}</li>
<li><Icon name="check" />{copy.starterItem}</li>
<li><Icon name="check" />{copy.alternatorItem}</li>
<li><Icon name="check" />{copy.electronicsItem}</li>
<li><Icon name="check" />{copy.absItem}</li>
<li><Icon name="check" />{copy.instrumentItem}</li>
<li><Icon name="check" />{copy.labourItem}</li>
</ul>
</div>
<div className="icard" style={{ borderTop: '4px solid var(--ink)' }}>
<h3 className="h3"><span style={{ width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--ink)', color: '#fff', clipPath: 'polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)' }}><Icon name="x" /></span>{copy.exclusionsTitle}</h3>
<ul className="xlist">
<li><Icon name="x" />{copy.wearExclusion}</li>
<li><Icon name="x" />{copy.maintenanceExclusion}</li>
<li><Icon name="x" />{copy.damageExclusion}</li>
<li><Icon name="x" />{copy.neglectExclusion}</li>
<li><Icon name="x" />{copy.modificationsExclusion}</li>
<li><Icon name="x" />{copy.cosmeticExclusion}</li>
<li><Icon name="x" />{copy.useExclusion}</li>
</ul>
</div>
</div>
<div className="notice mt2"><Icon name="info" /><span>This is a summary. Your warranty booklet sets out the full terms, claim limits and what you need to do to keep cover valid. Your legal rights are not affected.</span></div>
</div>
</section>
<section className="sec dark">
<div className="wrap badge">
<div>
<div className="sh" style={{ marginBottom: 0 }}><div><span className="tag">{copy.badgeTag}</span><h2 className="disp">{copy.badgeHeading} <em>{copy.badgeAccent}</em></h2><p>{copy.badgeIntro}</p></div></div>
<ol>
<li><span>1</span><div><b>{copy.badgeLocationTitle}</b><p>{copy.badgeLocationDetails}</p></div></li>
<li><span>2</span><div><b>{copy.badgePriceTitle}</b><p>{copy.badgePriceDetails}</p></div></li>
<li><span>3</span><div><b>{copy.standardCoverTitle}</b><p>{copy.standardCoverDetails}</p></div></li>
</ol>
<Link href="/used-bikes" className="btn btn-red mt3">{copy.warrantyStockLink} <Icon name="right" /></Link>
</div>
<div className="demo">
{demo && (
  <>
    <span className="arrow">Example: {demo.badge?.kind === 'warranty' ? `${demo.badge.months} months free` : 'warranty included'}</span>
    <BikeCard bike={demo} />
  </>
)}
</div>
</div>
</section>
<section className="sec claim" id="claim">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.claimTag}</span><h2 className="disp">{copy.claimHeading} <em>{copy.claimAccent}</em></h2><p>{copy.claimIntro}</p></div><Link href="/contact" className="btn btn-red"><Icon name="phone" />{copy.workshopContactButton}</Link></div>
<ol className="how">
<li><span className="ic"><Icon name="phone" /></span><h4><small>Step 01</small>{copy.reportTitle}</h4><p>{copy.reportDetails}</p></li>
<li><span className="ic"><Icon name="search" /></span><h4><small>Step 02</small>{copy.diagnosisTitle}</h4><p>{copy.diagnosisBeforeLink} <Link href="/workshop">{copy.diagnosisLink}</Link>{copy.diagnosisAfterLink}</p></li>
<li><span className="ic"><Icon name="doc" /></span><h4><small>Step 03</small>{copy.coverDecisionTitle}</h4><p>{copy.coverDecisionDetails}</p></li>
<li><span className="ic"><Icon name="wrench" /></span><h4><small>Step 04</small>{copy.repairTitle}</h4><p>{copy.repairDetails}</p></li>
</ol>
<div className="grid3 mt3">
<div className="icard"><div className="ic red"><Icon name="doc" /></div><h3>{copy.paperworkTitle}</h3><p>{copy.paperworkDetails}</p></div>
<div className="icard"><div className="ic"><Icon name="clock" /></div><h3>{copy.earlyReportTitle}</h3><p>{copy.earlyReportDetails}</p></div>
<div className="icard"><div className="ic"><Icon name="shield" /></div><h3>{copy.returnsTitle}</h3><p>{copy.returnsDetails}</p></div>
</div>
</div>
</section>
<section className="sec paper" id="inspection">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.inspectionTag}</span><h2 className="disp">{copy.inspectionHeading} <em>{copy.inspectionAccent}</em></h2><p>{copy.inspectionIntro}</p></div><Link href="/contact" className="lnk">{copy.enquiryLink} <Icon name="right" /></Link></div>
<div className="ibar">
<a href="#c1"><b>24</b><small>{copy.engineShortcut}</small></a>
<a href="#c2"><b>16</b><small>{copy.brakesShortcut}</small></a>
<a href="#c3"><b>18</b><small>{copy.suspensionShortcut}</small></a>
<a href="#c4"><b>14</b><small>{copy.wheelsShortcut}</small></a>
<a href="#c5"><b>20</b><small>{copy.electricsShortcut}</small></a>
<a href="#c6"><b>28</b><small>{copy.frameShortcut}</small></a>
</div>
<div className="clgrid">
<div className="cgrp wide" id="c1"><div className="cgh"><span className="ci"><Icon name="engine" /></span><b>{copy.engineCheckHeading}</b><em>24 checks</em></div><ol>{copy.engineCheckItems.split('\n').map((check, index) => <li key={index}><i>{String(index + 1).padStart(3, '0')}</i>{check}</li>)}</ol></div>
<div className="cgrp" id="c2"><div className="cgh"><span className="ci"><Icon name="shield" /></span><b>{copy.brakesCheckHeading}</b><em>16 checks</em></div><ol>{copy.brakesCheckItems.split('\n').map((check, index) => <li key={index}><i>{String(index + 25).padStart(3, '0')}</i>{check}</li>)}</ol></div>
<div className="cgrp" id="c3"><div className="cgh"><span className="ci"><Icon name="wrench" /></span><b>{copy.suspensionCheckHeading}</b><em>18 checks</em></div><ol>{copy.suspensionCheckItems.split('\n').map((check, index) => <li key={index}><i>{String(index + 41).padStart(3, '0')}</i>{check}</li>)}</ol></div>
<div className="cgrp" id="c4"><div className="cgh"><span className="ci"><Icon name="gauge" /></span><b>{copy.wheelsCheckHeading}</b><em>14 checks</em></div><ol>{copy.wheelsCheckItems.split('\n').map((check, index) => <li key={index}><i>{String(index + 59).padStart(3, '0')}</i>{check}</li>)}</ol></div>
<div className="cgrp" id="c5"><div className="cgh"><span className="ci"><Icon name="key" /></span><b>{copy.electricsCheckHeading}</b><em>20 checks</em></div><ol>{copy.electricsCheckItems.split('\n').map((check, index) => <li key={index}><i>{String(index + 73).padStart(3, '0')}</i>{check}</li>)}</ol></div>
<div className="cgrp wide" id="c6"><div className="cgh"><span className="ci"><Icon name="cal" /></span><b>{copy.frameCheckHeading}</b><em>28 checks</em></div><ol>{copy.frameCheckItems.split('\n').map((check, index) => <li key={index}><i>{String(index + 93).padStart(3, '0')}</i>{check}</li>)}</ol></div>
</div>
</div>
</section>
<section className="sec">
<div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.8fr) minmax(0,1.2fr)', gap: '50px' }} id="faqgrid">
<div><span className="sh"><span className="tag">{copy.faqTag}</span></span><h2 className="disp" style={{ fontSize: '64px', marginTop: '12px' }}>{copy.faqHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.faqAccent}</em></h2><p className="muted" style={{ marginTop: '12px', fontSize: '17px' }}>{copy.faqIntro}</p><Link href="/faq" className="btn btn-ink mt2">{copy.faqLink} <Icon name="right" /></Link></div>
<FaqList section="warranty" openFirst />
</div>
</section>

    </div>
  );
}
