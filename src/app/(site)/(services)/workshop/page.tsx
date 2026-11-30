import { getServiceContent } from '@/server/services/cms';
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { getBusiness, pageMetadata } from '@/server/services/cms';
import Link from 'next/link';
import { LeadForm } from '@/components/forms/LeadForm';
import { Icon } from '@/components/ui/Icon';
import '@/styles/pages/workshop.css';
import { workshopDates, workshopTimes } from '@/lib/workshop-booking';
import { connection } from 'next/server';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/workshop', {
  title: 'Motorcycle Servicing, MOT and Repairs',
  description: 'Motorcycle MOTs, servicing, tyres and repairs on all makes, by the team that preps every GearUp bike. Book online.',
});
}

export default async function WorkshopPage() {
  const [content, biz] = await Promise.all([getServiceContent("workshop"), getBusiness()]);
  const { copy } = content;
  await connection();
  const dates = workshopDates();
  return (
    <div className="pg-workshop" style={{ display: 'contents' }}>


<section className="phero ws">
<div className="slab" aria-hidden="true" style={{ width: '22%' }}></div>
<div className="wrap">
<div>
<div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Workshop and MOT</span></div>
<h1 className="disp">{copy.heroHeading} <em>{copy.heroAccent}</em></h1>
<p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
<div className="ctas"><a href="#book" className="btn btn-red"><Icon name="cal" />{copy.bookingButton}</a><a href="#prices" className="btn btn-ghost">{copy.pricesButton}</a></div>
<div className="wfacts"><span><Icon name="check" />{copy.makesBenefit}</span><span><Icon name="check" />{copy.bookingBenefit}</span><span><Icon name="check" />{copy.tyresBenefit}</span></div>
</div>
<div className="wphoto">
<img src="/assets/images/lifestyle/workshop-stand.webp" alt="The GearUp workshop with benches and tools" />
<div className="big"><b>{copy.photoHeading}</b><small>{copy.photoCaption}</small></div>
</div>
</div>
</section>
<section className="sec" id="prices">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.pricesTag}</span><h2 className="disp">{copy.pricesHeading} <em>{copy.pricesAccent}</em></h2><p>{copy.pricesIntro}</p></div><a href="#book" className="btn btn-ink"><Icon name="cal" />{copy.bookingLink}</a></div>
<table className="ptable">
<thead><tr><th>{copy.serviceColumn}</th><th>{copy.detailsColumn}</th><th className="pr">{copy.priceColumn}</th></tr></thead>
<tbody>
<tr className="hl"><td><b>{copy.motTitle}</b></td><td>{copy.motDetails}<small>{copy.motNote}</small></td><td className="pr">{content.rates[0] ? <><span className="from">Up to</span><b>£{content.rates[0]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.collectionTitle}</b></td><td>{copy.collectionDetails}<small>{copy.collectionNote}</small></td><td className="pr">{content.rates[1] ? <><span className="from">From</span><b>£{content.rates[1]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.preMotTitle}</b></td><td>{copy.preMotDetails}</td><td className="pr">{content.rates[2] ? <><span className="from">From</span><b>£{content.rates[2]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.interimTitle}</b></td><td>{copy.interimDetails}<small>{copy.interimNote}</small></td><td className="pr">{content.rates[3] ? <><span className="from">From</span><b>£{content.rates[3]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.fullServiceTitle}</b></td><td>{copy.fullServiceDetails}</td><td className="pr">{content.rates[4] ? <><span className="from">From</span><b>£{content.rates[4]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.tyreServiceTitle}</b></td><td>{copy.tyreServiceDetails}<small>{copy.tyreServiceNote}</small></td><td className="pr">{content.rates[5] ? <><span className="from">From</span><b>£{content.rates[5]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.chainTitle}</b></td><td>{copy.chainDetails}</td><td className="pr">{content.rates[6] ? <><span className="from">From</span><b>£{content.rates[6]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.brakeTitle}</b></td><td>{copy.brakeDetails}</td><td className="pr">{content.rates[7] ? <><span className="from">From</span><b>£{content.rates[7]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
<tr><td><b>{copy.diagnosticsTitle}</b></td><td>{copy.diagnosticsDetails}</td><td className="pr">{content.rates[8] ? <><span className="from">Per hour</span><b>£{content.rates[8]}</b></> : <a href="#book">{copy.priceRequestLink}</a>}</td></tr>
</tbody>
</table>

</div>
</section>
<section className="sec paper" id="book">
<div className="wrap split">
<LeadForm
  type="workshop"
  className="formcard"
  success={
    <div className="success">
      <Icon name="check" />
      <span>{copy.confirmationMessage}</span>
    </div>
  }
>
<h2>{copy.bookingHeading}</h2>
<p>{copy.bookingIntro}</p>
<div className="bsec" style={{ borderTop: 0, paddingTop: 0 }}>
<div className="h4"><i>1</i>Your bike</div>
<div className="frow">
<div className="fl"><label htmlFor="wreg">Registration</label><div className="plate"><span><i></i>UK</span><input id="wreg" placeholder="AB12 CDE" maxLength={8} /></div></div>
<div className="fl"><label htmlFor="wml">Mileage</label><input id="wml" placeholder="e.g. 8,500" inputMode="numeric" /><small>Roughly is fine.</small></div>
</div>
</div>
<div className="bsec">
<div className="h4"><i>2</i>What do you need?</div>
<div className="radios">
<label className="rcard on"><input type="radio" name="wsv" defaultChecked /><span className="dot"></span><span><b>MOT</b><small>{content.rates[0] ? "Up to £" + content.rates[0] : "Request MOT price"}</small></span></label>
<label className="rcard"><input type="radio" name="wsv" /><span className="dot"></span><span><b>MOT and service</b><small>Save a second trip</small></span></label>
<label className="rcard"><input type="radio" name="wsv" /><span className="dot"></span><span><b>MOT with collection</b><small>Collection and return, plus MOT fee</small></span></label>
<label className="rcard"><input type="radio" name="wsv" /><span className="dot"></span><span><b>Service only</b><small>Interim or full</small></span></label>
<label className="rcard"><input type="radio" name="wsv" /><span className="dot"></span><span><b>Tyres</b><small>Fit and balance</small></span></label>
<label className="rcard"><input type="radio" name="wsv" /><span className="dot"></span><span><b>Repair</b><small>Tell us below</small></span></label>
<label className="rcard"><input type="radio" name="wsv" /><span className="dot"></span><span><b>Not sure</b><small>We will call you</small></span></label>
</div>
</div>
<div className="bsec">
<div className="h4"><i>3</i>Day and time</div>
<div className="form">
<div className="fl" style={{ maxWidth: '320px' }}><label htmlFor="wdt">Date</label><div className="sel"><select id="wdt" required defaultValue={dates[0]?.value}>{dates.map((date) => <option key={date.value} value={date.value}>{date.label}</option>)}</select><Icon name="down" /></div></div>
<div className="fl"><span className="lbl">Preferred drop-off time</span>
<div className="slots" data-q="Preferred drop-off time">{workshopTimes.map((time) => <label key={time}><input type="radio" name="wtm" value={time} defaultChecked={time === "10:00"} /><span>{time}</span></label>)}</div>
</div>
</div>
<label className="chk mt1"><input type="checkbox" />Text me if an earlier slot comes up</label>
</div>
<div className="bsec">
<div className="h4"><i>4</i>Your details</div>
<div className="form">
<div className="frow"><div className="fl"><label htmlFor="wn">Name</label><input id="wn" placeholder="Full name" /></div><div className="fl"><label htmlFor="wm">Mobile</label><input id="wm" placeholder="07..." inputMode="tel" /></div></div>
<div className="fl"><label htmlFor="we">Email</label><input id="we" type="email" placeholder="you@example.com" /></div>
<div className="fl"><label htmlFor="wx">Anything we should know?</label><textarea id="wx" placeholder="Noises, warning lights, parts you want fitted"></textarea></div>
<button className="btn btn-red" type="submit"><Icon name="cal" />{copy.submitButton}</button>
</div>
</div>
</LeadForm>
<aside className="stick" style={{ display: 'grid', gap: '18px' }}>
<div className="icard">
<div className="h4" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}><span style={{ color: 'var(--red)' }} className="icwrap"><Icon name="info" /></span>{copy.bookingStepsHeading}</div>
<ul className="clist mt2" style={{ fontSize: '15px' }}>
<li><Icon name="check" />{copy.confirmationStep}</li>
<li><Icon name="check" />{copy.dropoffStep}</li>
<li><Icon name="check" />{copy.additionalWorkStep}</li>
<li><Icon name="check" />{copy.paymentStep}</li>
</ul>
</div>
<div className="icard dk">
<span className="ic red"><Icon name="clock" /></span>
<h3>{copy.hoursHeading}</h3>
<table className="hours mt1"><tbody>
{biz.hours.map(([day, time]) => <tr key={day} className={time.toLowerCase() === "closed" ? "c" : undefined}><td>{day}</td><td>{time}</td></tr>)}
</tbody></table>
<p style={{ marginTop: '14px' }}>{copy.phonePrompt} <b style={{ color: '#fff' }}>{biz.phone}</b>.</p>
</div>
</aside>
</div>
</section>
<section className="sec dark">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.benefitsTag}</span><h2 className="disp">{copy.benefitsHeading} <em>{copy.benefitsAccent}</em></h2><p>{copy.benefitsIntro}</p></div></div>
<div className="grid4b">
<div className="icard dk"><span className="ic red"><Icon name="wrench" /></span><h3>{copy.teamTitle}</h3><p>{copy.teamDetails}</p></div>
<div className="icard dk"><span className="ic"><Icon name="engine" /></span><h3>{copy.makesTitle}</h3><p>{copy.makesDetails}</p></div>
<div className="icard dk"><span className="ic"><Icon name="phone" /></span><h3>{copy.quoteTitle}</h3><p>{copy.quoteDetails}</p></div>
<div className="icard dk"><span className="ic"><Icon name="doc" /></span><h3>{copy.recordsTitle}</h3><p>{copy.recordsDetails}</p></div>
</div>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="tyre">
<div className="ti"><img src="/assets/images/lifestyle/workshop-tools.webp" alt="Socket set in the GearUp workshop" /></div>
<div className="tb">
<span className="sh" style={{ margin: 0 }}><span className="tag" style={{ background: 'var(--red)' }}>{copy.tyresTag}</span></span>
<h2 className="disp" style={{ fontSize: '60px', marginTop: '12px' }}>{copy.tyresHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.tyresAccent}</em></h2>
<p>{copy.tyresIntro}</p>
<ul className="clist">
<li><Icon name="check" />{copy.tyreTypesItem}</li>
<li><Icon name="check" />{copy.balanceItem}</li>
<li><Icon name="check" />{copy.wheelsItem}</li>
<li><Icon name="check" />{copy.checksItem}</li>
</ul>
<div className="ctas" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '26px' }}><a href="#book" className="btn btn-red">{copy.tyresBookingLink}</a><Link href="/accessories" className="btn btn-ghost">{copy.partsLink}</Link></div>
</div>
</div>
</div>
</section>
<section className="insp-band" id="inspection">
<div className="ib-img"><img src="/assets/images/lifestyle/mechanic-engine.webp" alt="Close-up of an engine being inspected" /><div className="big"><b>120</b><small>{copy.inspectionPhotoCaption}</small></div></div>
<div className="ib-body">
<span className="sh" style={{ margin: 0 }}><span className="tag">{copy.inspectionTag}</span></span>
<h2 className="disp" style={{ fontSize: '60px', marginTop: '12px' }}>{copy.inspectionHeading} <em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.inspectionAccent}</em> {copy.inspectionHeadingEnd}</h2>
<p className="muted" style={{ fontSize: '17px', marginTop: '12px' }}>{copy.inspectionIntro}</p>
<div className="cats">
<div>{copy.engineCategory}<span>24</span></div><div>{copy.brakesCategory}<span>16</span></div>
<div>{copy.suspensionCategory}<span>18</span></div><div>{copy.wheelsCategory}<span>14</span></div>
<div>{copy.electricsCategory}<span>20</span></div><div>{copy.frameCategory}<span>28</span></div>
</div>
<Link href="/warranty#inspection" className="lnk" style={{ marginTop: '26px' }}>{copy.inspectionLink} <Icon name="right" /></Link>
</div>
</section>

    </div>
  );
}
