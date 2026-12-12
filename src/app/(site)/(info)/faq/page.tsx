import { getPageContent } from '@/server/services/page-content';
import type { Metadata } from 'next';
import { pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { FaqSearch } from '@/components/info/FaqSearch';
import { Icon } from '@/components/ui/Icon';
import { getBusiness, getFaqs } from '@/server/services/cms';
import '@/styles/pages/faq.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/faq', {
  title: 'Help and FAQs',
  description: 'Answers on reserving a bike, finance, part-exchange, delivery, your account, warranty, the workshop and accessories orders.',
});
}

export default async function FaqPage() {
  const copy = await getPageContent('faq');
  const biz = await getBusiness();
  const groups = ['buying', 'finance', 'px', 'delivery', 'account', 'warranty', 'workshop', 'accessories'] as const;
  const counts = Object.fromEntries(await Promise.all(groups.map(async (g) => [g, (await getFaqs(`faq-${g}`)).length] as const))) as Record<(typeof groups)[number], number>;
  return (
    <div className="pg-faq" style={{ display: 'contents' }}>


<section className="phero">
<div className="slab" aria-hidden="true"></div>
<div className="wrap" style={{ alignItems: 'center' }}>
<div>
<div className="crumbs"><Link href="/">{copy.LinkHome}</Link><span className="s">/</span><span>{copy.spanHelpAndFAQs}</span></div>
<h1 className="disp">{copy.h1Questions}{" "}<em>{copy.emAnswered}</em></h1>
<p className="lede">{copy.pBuyingFinanceDeliveryWarrantyAndTheWorkshopStraightAnswers}</p>
<FaqSearch phone={biz.phone} />
<div className="fpop"><span>{copy.spanPopular}</span><a href="#buying">{copy.aReservingFor99}</a><a href="#delivery">{copy.aDelivery}</a><a href="#warranty">{copy.aWarranty}</a></div>
</div>
<div className="fcats">
<a href="#buying"><Icon name="card" />{copy.aBuying}</a>
<a href="#finance"><Icon name="tag" />{copy.aFinance}</a>
<a href="#px"><Icon name="key" />{copy.aPartExchange}</a>
<a href="#delivery"><Icon name="truck" />{copy.aDelivery2}</a>
<a href="#account"><Icon name="user" />{copy.aMyAccount}</a>
<a href="#warranty"><Icon name="shield" />{copy.aWarranty2}</a>
<a href="#workshop"><Icon name="wrench" />{copy.aWorkshop}</a>
<a href="#accessories"><Icon name="bag" />{copy.aAccessories}</a>
</div>
</div>
</section>
<section className="sec" style={{ paddingTop: '56px' }}>
<div className="wrap fhub">
<nav className="faqnav" aria-label="FAQ categories">
<div className="h4">{copy.divCategories}</div>
<a href="#buying" className="on">{copy.aBuyingReserving}<i>{counts.buying}</i></a>
<a href="#finance">{copy.aFinance2}<i>{counts.finance}</i></a>
<a href="#px">{copy.aPartExSelling}<i>{counts.px}</i></a>
<a href="#delivery">{copy.aDeliveryCollection}<i>{counts.delivery}</i></a>
<a href="#account">{copy.aMyAccount2}<i>{counts.account}</i></a>
<a href="#warranty">{copy.aWarrantyReturns}<i>{counts.warranty}</i></a>
<a href="#workshop">{copy.aWorkshop2}<i>{counts.workshop}</i></a>
<a href="#accessories">{copy.aAccessoriesOrders}<i>{counts.accessories}</i></a>
<Link href="/used-bikes" className="stuck promo-img faq-promo" aria-label="Find your next bike: browse bikes">
{/* eslint-disable-next-line @next/next/no-img-element */}
<img src="/assets/images/promos/find-your-next-bike.webp" alt="Find your next bike. Checked, prepared and ready to ride, with nationwide delivery. Browse bikes" width={900} height={988} loading="lazy" />
</Link>
</nav>
<div>
<div className="fgrp" id="buying">
<div className="gh"><span className="ic"><Icon name="card" /></span><h2>{copy.h2BuyingReserving}</h2><Link href="/used-bikes" className="lnk">{copy.LinkBrowseBikes}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-buying" openFirst />
</div>
<div className="fgrp" id="finance">
<div className="gh"><span className="ic"><Icon name="tag" /></span><h2>{copy.h2Finance}</h2><Link href="/finance" className="lnk">{copy.LinkFinanceOptions}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-finance" />
</div>
<div className="fgrp" id="px">
<div className="gh"><span className="ic"><Icon name="key" /></span><h2>{copy.h2PartExchangeSelling}</h2><Link href="/part-exchange" className="lnk">{copy.LinkValueMyBike}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-px" />
</div>
<div className="fgrp" id="delivery">
<div className="gh"><span className="ic"><Icon name="truck" /></span><h2>{copy.h2DeliveryCollection}</h2><Link href="/contact" className="lnk">{copy.LinkAskForAPrice}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-delivery" />
</div>
<div className="fgrp" id="account">
<div className="gh"><span className="ic"><Icon name="user" /></span><h2>{copy.h2MyAccount}</h2><Link href="/account" className="lnk">{copy.LinkMyAccount}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-account" />
</div>
<div className="fgrp" id="warranty">
<div className="gh"><span className="ic"><Icon name="shield" /></span><h2>{copy.h2WarrantyReturns}</h2><Link href="/warranty" className="lnk">{copy.LinkWarrantyDetails}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-warranty" />
</div>
<div className="fgrp" id="workshop">
<div className="gh"><span className="ic"><Icon name="wrench" /></span><h2>{copy.h2Workshop}</h2><Link href="/workshop" className="lnk">{copy.LinkBookAService}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-workshop" />
</div>
<div className="fgrp" id="accessories">
<div className="gh"><span className="ic"><Icon name="bag" /></span><h2>{copy.h2AccessoriesOrders}</h2><Link href="/accessories" className="lnk">{copy.LinkShopAccessories}{" "}<Icon name="right" /></Link></div>
<FaqList section="faq-accessories" />
</div>
</div>
</div>
</section>
<section className="faq-bike-strip" aria-label="Browse bikes by style">
<div className="wrap">
{[
  ['sports', 'Sportsbike', 'styles/sportsbike.webp'],
  ['naked', 'Naked', 'cutouts/kawasaki-z900.webp'],
  ['adventure', 'Adventure', 'styles/adventure.webp'],
  ['cruiser', 'Cruiser', 'styles/cruiser.webp'],
  ['classic', 'Classic', 'cutouts/triumph-bonneville.webp'],
  ['tourer', 'Tourer', 'styles/tourer.webp'],
  ['scooter', 'Scooter', 'styles/scooter-moped.webp'],
  ['enduro', 'Enduro', 'styles/enduro.webp'],
].map(([key, label, img]) => (
  <Link key={key} href={`/used-bikes?style=${key}`} title={label}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/assets/images/${img}`} alt="" loading="lazy" />
    <span>{label}</span>
  </Link>
))}
</div>
</section>
<section className="sec paper">
<div className="wrap">
<div className="sh"><div><span className="tag">{copy.spanContact}</span><h2 className="disp">{copy.h2CanTFind}{" "}<em>{copy.emYourAnswer}</em></h2><p>{copy.pTalkToARealPersonAtTheShowroomQuote}</p></div><Link href="/contact" className="btn btn-red">{copy.LinkContactPage}{" "}<Icon name="right" /></Link></div>
<div className="cblocks">
<Link href="/contact" className="cblock"><span className="ic"><Icon name="phone" /></span><div><b>{copy.bCallUs}</b><span>{biz.phone}</span><span>{copy.spanMondayToSaturdaySeeHoursBelow}</span></div></Link>
<Link href="/contact" className="cblock"><span className="ic"><Icon name="wa" /></span><div><b>{copy.bWhatsApp}</b><span>{copy.spanMessageUsAnyTime}</span><span>{copy.spanWeReplyInOpeningHours}</span></div></Link>
<Link href="/contact" className="cblock"><span className="ic"><Icon name="mail" /></span><div><b>{copy.bEmail}</b><span>{biz.email}</span><span>{copy.spanForOrdersQuoteGUNumber}</span></div></Link>
</div>
</div>
</section>

    </div>
  );
}
