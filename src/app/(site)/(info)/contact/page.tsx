import { getPageContent } from '@/server/services/page-content';
import type { Metadata } from 'next';
import { telHref, waHref } from '@/lib/cms';
import { getBusiness, pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { getPublicBikes } from '@/server/services/bikes';
import { StockBikeField } from '@/components/forms/StockBikeField';
import { LeadForm } from '@/components/forms/LeadForm';
import { Icon } from '@/components/ui/Icon';
import '@/styles/pages/contact.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/contact', {
  title: 'Contact GearUp Motorcycles · Call, WhatsApp or visit',
  description: 'Call 0744 072 1478, WhatsApp or email us. Book a viewing or video walkaround, and find our showroom and opening hours.',
});
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ bike?: string | string[] }> }) {
  const copy = await getPageContent('contact');
  const [biz, bikes, query] = await Promise.all([getBusiness(), getPublicBikes(), searchParams]);
  const addr = biz.address.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const addrMain = addr[0] ?? 'Leeds, West Yorkshire';
  const addrRest = addr.slice(1).join(', ') || 'Viewings by appointment';
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr.length ? addr.join(', ') : 'GearUp Motorcycles Leeds')}`;
  return (
    <div className="pg-contact" style={{ display: 'contents' }}>


<section className="phero ct-hero">
<div className="slab" aria-hidden="true"></div>
<div className="wrap" style={{ paddingBottom: '76px' }}>
<div>
<div className="crumbs"><Link href="/">{copy.LinkHome}</Link><span className="s">/</span><span>{copy.spanContactUs}</span></div>
<h1 className="disp">{copy.h1TalkTo}{" "}<em>{copy.emARealPerson}</em></h1>
<p className="lede">{copy.pQuestionsAboutABikeFinanceOrDeliveryCallWhatsApp}</p>
</div>
<div className="pbox">
<span className="open">{copy.spanShowroomEnquiries}</span>
<div><b>{biz.phone}</b><small>{biz.hours.map(([day, time]) => `${day} ${time}`).join(" · ")}</small></div>
<div className="row"><a href={telHref(biz.phone)} className="btn btn-red"><Icon name="phone" />{copy.aCallNow}</a><a href={waHref(biz.whatsapp)} className="btn btn-wa" target="_blank" rel="noopener"><Icon name="wa" />{copy.aWhatsApp}</a></div>
</div>
</div>
</section>
<section className="sec" style={{ paddingTop: 0 }}>
<div className="wrap">
<div className="cblocks four">
<div className="cblock"><span className="ic"><Icon name="phone" /></span><div><b>{copy.bCallUs}</b><a href={telHref(biz.phone)} className="go">{biz.phone}</a><span>{copy.spanSalesFinanceAndWorkshop}</span></div></div>
<div className="cblock wa"><span className="ic"><Icon name="wa" /></span><div><b>{copy.bWhatsApp}</b><a href={waHref(biz.whatsapp)} className="go">{biz.phone}</a><span>{copy.spanSendPhotosOfYourPartEx}</span></div></div>
<div className="cblock"><span className="ic"><Icon name="mail" /></span><div><b>{copy.bEmail}</b><a href={`mailto:${biz.email}`} className="go email">{biz.email}</a><span>{copy.spanWeReplyInOpeningHours}</span></div></div>
<div className="cblock"><span className="ic"><Icon name="pin" /></span><div><b>{copy.bShowroom}</b><a href={mapUrl} className="go" target="_blank" rel="noopener">{addrMain}</a><span>{addrRest}</span></div></div>
</div>
</div>
</section>
<section className="sec paper" id="enquiry">
<div className="wrap">
<div className="split">
<LeadForm
  type="contact"
  className="formcard"
  success={
    <>
      <h2>{copy.enquiryHeading}</h2>
      <div className="success mt2">
        <Icon name="check" />
        {copy.enquiryThanks}
      </div>
    </>
  }
>
<div className="fh"><div><h2>{copy.enquiryHeading}</h2><p className="muted" style={{ marginTop: '8px' }}>{copy.enquiryIntro}</p></div><span className="rt"><Icon name="clock" />{copy.enquiryReplyTime}</span></div>
<div className="fbody form mt2">
<div><span className="qlbl">What is it about?</span>
<div className="radios etype">
<label className="rcard on"><input type="radio" name="et" defaultChecked /><span className="dot"></span><span><b>Viewing</b><small>See it in person</small></span></label>
<label className="rcard"><input type="radio" name="et" /><span className="dot"></span><span><b>Video call walkaround</b><small>Live, from the showroom</small></span></label>
<label className="rcard"><input type="radio" name="et" /><span className="dot"></span><span><b>Finance</b><small>Subject to status</small></span></label>
<label className="rcard"><input type="radio" name="et" /><span className="dot"></span><span><b>Part-exchange</b><small>Value your bike</small></span></label>
<label className="rcard"><input type="radio" name="et" /><span className="dot"></span><span><b>Something else</b><small>Workshop, kit, anything</small></span></label>
</div>
</div>
<StockBikeField bikes={bikes} requestedSlug={query.bike} id="bk" label="Which bike? (optional)" />
<div className="frow"><div className="fl"><label htmlFor="cn">Your name</label><input id="cn" placeholder="First and last name" /></div><div className="fl"><label htmlFor="cm">Mobile</label><input id="cm" placeholder="07..." inputMode="tel" /></div></div>
<div className="frow"><div className="fl"><label htmlFor="ce">Email</label><input id="ce" type="email" placeholder="you@example.com" /></div><div className="fl"><label htmlFor="cc">Best way to reply</label><div className="sel"><select id="cc"><option>Phone call</option><option>WhatsApp</option><option>Email</option></select><Icon name="down" /></div></div></div>
<div className="frow"><div className="fl"><label htmlFor="cd">Preferred date</label><input id="cd" type="date" /></div><div className="fl"><label htmlFor="ctm">Preferred time</label><div className="sel"><select id="ctm"><option>Morning (9:00 to 12:00)</option><option>Afternoon (12:00 to 15:00)</option><option>Late afternoon (15:00 to 17:30)</option><option>Saturday (9:00 to 16:00)</option></select><Icon name="down" /></div></div></div>
<div className="fl"><label htmlFor="msg">Message</label><textarea id="msg" placeholder="e.g. I would like to view the MT-07 on Saturday morning."></textarea></div>
<label className="chk"><input type="checkbox" defaultChecked /><span>Text me updates about this enquiry. We never share your details. See our <Link href="/legal/privacy">privacy policy</Link>.</span></label>
<button className="btn btn-red" type="submit">{copy.enquirySubmit} <Icon name="right" /></button>
</div>
</LeadForm>
<div className="side stick">
<div className="hours">
<h3>{copy.h3OpeningHours}</h3>
<dl>{biz.hours.map(([day, time]) => <div key={day} style={{ display: "contents" }}><dt>{day}</dt><dd>{time}</dd></div>)}<dt>{copy.dtBankHolidays}</dt><dd>{copy.ddCallAhead}</dd></dl>
<p>{copy.pViewingsByAppointmentBasisOnlySoTheBikeIs}</p>
</div>
<div className="mapbox" id="map">
<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="600" height="400" fill="#e4e5df" />
<rect x="20" y="20" width="150" height="110" fill="#d3dfc8" />
<rect x="420" y="250" width="170" height="140" fill="#d3dfc8" />
<path d="M-20 340 C120 300 220 360 360 330 S560 280 640 300" stroke="#bcd3e3" strokeWidth="22" fill="none" />
<g stroke="#fff" strokeWidth="14" fill="none">
<path d="M0 160 H600" /><path d="M0 250 H600" /><path d="M200 0 V400" /><path d="M380 0 V400" /><path d="M90 0 V400" /><path d="M500 0 V230" />
</g>
<g stroke="#fff" strokeWidth="6" fill="none"><path d="M0 70 H600" /><path d="M290 0 V400" /><path d="M200 210 H380" /><path d="M380 110 H600" /></g>
<path d="M0 400 L260 0" stroke="#f6d36b" strokeWidth="18" fill="none" />
<path d="M0 400 L260 0" stroke="#fff" strokeWidth="2" strokeDasharray="10 10" fill="none" />
<g fill="#d6d6cf"><rect x="210" y="170" width="70" height="32" /><rect x="300" y="170" width="70" height="32" /><rect x="300" y="120" width="70" height="32" /><rect x="390" y="170" width="100" height="70" /><rect x="100" y="170" width="90" height="70" /></g>
<text x="30" y="150" fontFamily="Arial" fontSize="12" fill="#6f7a66">Park</text>
<text x="395" y="154" fontFamily="Arial" fontSize="12" fill="#8a8a84">High Street</text>
<text x="210" y="242" fontFamily="Arial" fontSize="12" fill="#8a8a84">Station Road</text>
</svg>
<span className="mpin" aria-hidden="true"></span>
<span className="pinlab"><Icon name="pin" />{copy.spanGearUpMotorcycles}</span>
<div className="mfoot"><span><b>{addrMain}</b><small>{addrRest}</small></span><a href={mapUrl} className="btn btn-ink" target="_blank" rel="noopener">{copy.aGetDirections}</a></div>
</div>
</div>
</div>
</div>
</section>
<section className="sec">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.spanCanTMakeItIn}</span><h2 className="disp">{copy.h2BuyFrom}{" "}<em>{copy.emAnywhere}</em>{" "}{copy.h2InTheUK}</h2><p>{copy.pMostOfOurCustomersNeverVisitHereIsHow}</p></div></div>
<div className="alt">
<div className="icard"><div className="ic red"><Icon name="play" /></div><h3>{copy.h3VideoWalkaround}</h3><p>{copy.pEveryBikeHasAFilmedWalkaroundWantACloser}</p><a href={biz.socials.youtube || "/used-bikes"} className="lnk mt1" target="_blank" rel="noopener">{copy.LinkWatchTheVideos}{" "}<Icon name="right" /></a></div>
<div className="icard"><div className="ic"><Icon name="lock" /></div><h3>{copy.h3ReserveFor99}</h3><p>{copy.pPayTheDepositOnlineAndTheBikeComesOff}</p><Link href="/faq#buying" className="lnk mt1">{copy.LinkHowReservingWorks}{" "}<Icon name="right" /></Link></div>
<div className="icard"><div className="ic"><Icon name="truck" /></div><h3>{copy.h3DeliveredToYourDoor}</h3><p>{copy.pNationwideDeliveryPricedPerMileFromOurShowroomCall}</p><a href="#enquiry" className="lnk mt1">{copy.aAskForADeliveryPrice}{" "}<Icon name="right" /></a></div>
</div>
</div>
</section>
<section className="sec paper">
<div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.8fr) minmax(0,1.2fr)', gap: '50px' }} id="faqgrid">
<div><span className="sh"><span className="tag">{copy.spanFAQs}</span></span><h2 className="disp" style={{ fontSize: '64px', marginTop: '12px' }}>{copy.h2BeforeYou}{" "}<em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.emGetInTouch}</em></h2><p className="muted" style={{ marginTop: '12px', fontSize: '17px' }}>{copy.pQuickAnswersToWhatPeopleAskUsMost}</p><Link href="/faq" className="btn btn-ink mt2">{copy.LinkAllFAQs}{" "}<Icon name="right" /></Link></div>
<FaqList section="contact" openFirst />
</div>
</section>

    </div>
  );
}
