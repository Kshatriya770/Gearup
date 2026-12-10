import { getPageContent } from '@/server/services/page-content';
/* eslint-disable @next/next/no-img-element -- images are sized by the existing CSS */
import type { Metadata } from 'next';
import { getBanners, getBusiness, getReviews, pageMetadata } from '@/server/services/cms';
import { FaqList } from '@/components/cms/FaqList';
import Link from 'next/link';
import { BikeCard } from '@/components/bikes/BikeCard';
import { FinanceSlider } from '@/components/finance/FinanceSlider';
import { AlertForm } from '@/components/forms/AlertForm';
import { HeroCarousel, type HeroSlide } from '@/components/home/HeroCarousel';
import { SearchDock } from '@/components/home/SearchDock';
import { ValuationSection } from '@/components/home/ValuationSection';
import { Icon } from '@/components/ui/Icon';
import { RideIn, ScrollReveal } from '@/components/ui/ScrollReveal';
import { Stars } from '@/components/ui/Stars';
import { getPublicBikes } from '@/server/services/bikes';
import { applyFilters, parseFilters } from '@/lib/bike-filters';
import { gbp, monthlyPayment } from '@/lib/format';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/', {
  title: { absolute: 'GearUp Motorcycles · Quality Used Motorbikes, Delivered UK-Wide' },
  description:
    'Used motorbikes for sale in West Yorkshire. Reserve online for £99, finance and part-exchange welcome, with nationwide delivery.',
});
}



const brands: { key: string; name: string; logo: string }[] = [
  { key: 'lexmoto', name: 'Lexmoto', logo: 'lexmoto.svg' },
  { key: 'honda', name: 'Honda', logo: 'honda.webp' },
  { key: 'yamaha', name: 'Yamaha', logo: 'yamaha.svg' },
  { key: 'kawasaki', name: 'Kawasaki', logo: 'kawasaki.webp' },
  { key: 'triumph', name: 'Triumph', logo: 'triumph.svg' },
  { key: 'vespa', name: 'Vespa', logo: 'vespa.svg' },
  { key: 'keeway', name: 'Keeway', logo: 'keeway.webp' },
  { key: 'bmw', name: 'BMW', logo: 'bmw.svg' },
  { key: 'suzuki', name: 'Suzuki', logo: 'suzuki.svg' },
  { key: 'ducati', name: 'Ducati', logo: 'ducati.svg' },
  { key: 'ktm', name: 'KTM', logo: 'ktm.svg' },
  { key: 'royalenfield', name: 'Royal Enfield', logo: 'royalenfield.svg' },
  { key: 'harley', name: 'Harley-Davidson', logo: 'harley.webp' },
  { key: 'aprilia', name: 'Aprilia', logo: 'aprilia.webp' },
  { key: 'piaggio', name: 'Piaggio', logo: 'piaggio.webp' },
  { key: 'benelli', name: 'Benelli', logo: 'benelli.webp' },
  { key: 'sym', name: 'SYM', logo: 'sym.webp' },
  { key: 'zontes', name: 'Zontes', logo: 'zontes.webp' },
  { key: 'sinnis', name: 'Sinnis', logo: 'sinnis.webp' },
];



const styles = [
  { key: 'sports', label: 'Sportsbike', img: 'styles/sportsbike.webp' },
  { key: 'naked', label: 'Naked', img: 'cutouts/kawasaki-z900.webp' },
  { key: 'adventure', label: 'Adventure', img: 'styles/adventure.webp' },
  { key: 'cruiser', label: 'Cruiser', img: 'styles/cruiser.webp' },
  { key: 'classic', label: 'Classic', img: 'cutouts/triumph-bonneville.webp' },
  { key: 'tourer', label: 'Tourer', img: 'styles/tourer.webp' },
  { key: 'scooter', label: 'Scooter/Moped', img: 'styles/scooter-moped.webp' },
  { key: 'enduro', label: 'Enduro', img: 'styles/enduro.webp' },
];



/** [feature, private seller, online classifieds]; true = tick, false = cross, string = text */







function Tick({ value }: { value: string | boolean }) {
  if (typeof value === 'string') return <>{value}</>;
  return value ? (
    <svg className="i y" aria-label="Yes">
      <use href="#i-check" />
    </svg>
  ) : (
    <svg className="i n" aria-label="No">
      <use href="#i-x" />
    </svg>
  );
}

function BrandLink({ brand, hidden = false }: { brand: (typeof brands)[number]; hidden?: boolean }) {
  return (
    <Link href={`/used-bikes?make=${brand.key}`} title={brand.name} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}>
      <img src={`/assets/images/brands/${brand.logo}`} alt={brand.name} className={`bl-${brand.key}`} />
    </Link>
  );
}

const tpWord = (r: number) => (r >= 4.5 ? 'Excellent' : r >= 4 ? 'Great' : r >= 3 ? 'Good' : 'Average');
const reviewDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default async function HomePage() {
  const copy = await getPageContent('home');
  const [bikes, biz, banners, reviews] = await Promise.all([getPublicBikes(), getBusiness(), getBanners('home_hero'), getReviews()]);
  // Hero slides come from the CMS. A slide linked to a bike in stock shows that bike's live price.
  const heroSlides: HeroSlide[] = banners
    .filter((b) => b.imageUrl)
    .map((b) => {
      const bike = b.linkUrl?.startsWith('/used-bikes/') ? bikes.find((x) => `/used-bikes/${x.slug}` === b.linkUrl) : undefined;
      return {
        href: b.linkUrl || '/used-bikes',
        // A slide linked to a bike with a cut-out shows the cut-out (no background), like the original design.
        image: bike?.cutout ?? b.imageUrl!,
        photo: !bike?.cutout && b.imageUrl!.includes('/bikes/'),
        name: b.title,
        kicker: b.subtitle ?? '',
        price: bike ? gbp(bike.price) : undefined,
        monthly: bike ? gbp(monthlyPayment(bike.price, 48), 2) : undefined,
        warrantyMonths: bike?.badge?.kind === 'warranty' ? bike.badge.months : undefined,
      };
    });
  const count = (query: Record<string, string>) => applyFilters(bikes, parseFilters(query)).length;
  const budgets = [
    ...[100, 150, 200].map(amount => ({ href: '/used-bikes?monthly=' + amount, small: copy.budgetUpTo, big: '£' + amount, note: `${copy.budgetMonthly} · ${count({ monthly: String(amount) })} ${copy.LinkBikes}`, learner: false })),
    { href: '/used-bikes', small: copy.budgetAny, big: copy.budgetAll, note: `${copy.budgetStock} · ${bikes.length} ${copy.LinkBikes}`, learner: false },
    { href: '/used-bikes?cc=125', small: copy.budget125Top, big: '125cc', note: `${copy.budget125Note} · ${count({ cc: '125' })} ${copy.LinkBikes}`, learner: true },
    { href: '/used-bikes?cc=50', small: copy.budget50Top, big: '50cc', note: `${copy.budget50Note} · ${count({ cc: '50' })} ${copy.LinkBikes}`, learner: true },
  ];
  const why = ['choice', 'service', 'quality', 'prices'].map(key => ({ icon: 'why-' + key + '.png', word: copy[key + 'Title'], text: copy[key + 'Text'] }));
  const compare = ['comparisonWarranty', 'comparisonFinance', 'comparisonPartExchange', 'comparisonReserve', 'comparisonReturns'].map(key => [copy[key], false, false] as const);
  const warrantyTiers = [
    { n: 30, unit: copy.warrantyDays, note: copy.warrantyEvery, on: true },
    { n: 3, unit: copy.warrantyMonths, note: copy.warrantySelected },
    { n: 6, unit: copy.warrantyMonths, note: copy.warrantySelected },
    { n: 12, unit: copy.warrantyMonths, note: copy.warrantyExtended },
    { n: 24, unit: copy.warrantyMonths, note: copy.warrantyExtended },
  ];
  const tp = biz.trustpilot;
  const tpStars = { full: Math.floor(tp.rating), half: tp.rating % 1 >= 0.5 };
  const featured = bikes.filter((b) => b.featured).slice(0, 5);

  return (
    <>
      <section className="hero">
        <div className="slab" aria-hidden="true"></div>
        <div className="wrap">
          <div>
            <span className="eyebrow">
              <b>{copy.bGearUp}</b>{copy.spanUsedMotorbikeSpecialists}</span>
            <h1 className="disp">{copy.h1QualityUsedBikes}<span>{copy.spanAtYourDoor}</span>
            </h1>
            <p className="lede">{copy.pExploreOurCurrentStockAndViewTheAvailableRecords}</p>
            <div className="ctas">
              <Link href="/used-bikes" className="btn btn-red">{copy.LinkBrowse}{" "}{bikes.length}{" "}{copy.LinkBikes}{" "}<Icon name="right" />
              </Link>
              <a href="#value" className="btn btn-ghost">{copy.aValueMyBike}</a>
            </div>
            <div className="trust">
              <span className="tp">
                <Stars {...tpStars} />
                <span>
                  <b>{tp.rating}</b>{" "}{copy.spanOnTrustpilot}</span>
              </span>
              <span className="sep"></span>
              <span className="ck">
                <Icon name="check" />{copy.spanPartExchangeWelcome}</span>
              <span className="ck">
                <Icon name="check" />{copy.span14DayMoneyBack}</span>
            </div>
            <div className="nofee">
              <span className="nf-ic" aria-hidden="true">
                <Icon name="tag" />
              </span>
              <span>
                <b>{copy.bNoAdminFees}</b>
                <small>{copy.smallWhatYouSeeIsWhatYouPay}</small>
              </span>
            </div>
          </div>
          <HeroCarousel slides={heroSlides} />
        </div>
      </section>

      <SearchDock stock={bikes.map(({ make, model, style }) => ({ make, model, style }))} />

      <section className="stats" aria-label="Why buy from GearUp">
        <div className="wrap">
          <div className="stat">
            <b>{bikes.length}</b>
            <span>{copy.spanBikesInStock}<small>{copy.smallNewArrivalsEveryWeek}</small>
            </span>
          </div>
          <div className="stat">
            <b>£99</b>
            <span>{copy.spanReservation}<small>{copy.smallReserveYourBikeOnline}</small>
            </span>
          </div>
          <div className="stat">
            <b>30</b>
            <span>{copy.spanDaysWarranty}<small>{copy.smallStandardLongerOnSelectedBikes}</small>
            </span>
          </div>
          <div className="stat">
            <b>£99</b>
            <span>{copy.spanToReserveOnline}<small>{copy.smallTakenOffThePriceOfTheBike}</small>
            </span>
          </div>
        </div>
      </section>

      <section className="sec" id="stock">
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="tag">{copy.spanJustArrived}</span>
              <h2 className="disp">{copy.h2FreshOnThe}{" "}<em>{copy.emForecourt}</em>
              </h2>
              <p>{copy.pBrowseTheLatestArrivalsAndReserveYourBikeOnline}</p>
            </div>
            <Link href="/used-bikes" className="btn btn-ink">{copy.LinkSeeAll}{" "}{bikes.length}{" "}{copy.LinkBikes2}{" "}<Icon name="right" />
            </Link>
          </div>
          <div className="stock">
            {featured.map((bike, i) => (
              <BikeCard key={bike.slug} bike={bike} big={i === 0} />
            ))}
          </div>
          <div className="stock-note">
            <span>Monthly figures are an example over 48 months, £0 deposit, 19.9% APR representative. Finance subject to status and affordability.</span>
            <a href="#alerts" className="lnk">{copy.aSetUpANewStockAlert}{" "}<Icon name="right" />
            </a>
          </div>
        </div>
      </section>

      <section className="sec brandsec">
        <div className="wrap">
          <div className="brands-head">
            <span className="tag">{copy.spanShopByMake}</span>
            <h2>{copy.brandsTitle}</h2>
            <p className="brands-sub">{copy.brandsSubtitle}</p>
            <p className="brands-text">{copy.brandsText}</p>
          </div>
        </div>
        <div className="marquee">
          <div className="mq-track">
            {brands.map((b) => (
              <BrandLink key={b.key} brand={b} />
            ))}
            {/* second copy makes the scrolling loop seamless */}
            {brands.map((b) => (
              <BrandLink key={`${b.key}-2`} brand={b} hidden />
            ))}
          </div>
        </div>
        <div className="brands-all">
          <Link href="/used-bikes" className="btn btn-ink">{copy.LinkAllMakes} <Icon name="right" /></Link>
        </div>
      </section>

      <section className="sec paper" id="budget">
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="tag">{copy.spanShopByBudget}</span>
              <h2 className="disp">{copy.h2WhatCanYou}{" "}<em>{copy.emAfford}</em>
              </h2>
              <p>{copy.pStartWithAMonthlyFigureWeWillShowYou}</p>
            </div>
          </div>
          <div className="budget">
            {budgets.map((b) => (
              <Link key={b.big} href={b.href} className={b.learner ? 'bud lrn' : 'bud'}>
                <small>{b.small}</small>
                <b>{b.big}</b>
                <span>{b.note}</span>
                <em>{copy.emViewBikes}{" "}<Icon name="right" />
                </em>
              </Link>
            ))}
          </div>

          <div className="fincta">
            <div>
              <span className="fc-k">{copy.spanGearUpFinance}</span>
              <h3 className="disp">{copy.h3GoodCreditPoorCredit}<br />
                <em>{copy.emWeVeGotYouCovered}</em>
              </h3>
              <p>{copy.pTellUsALittleAboutYourselfAndOurFinance}</p>
            </div>
            <div className="fc-a">
              <Link href="/finance#apply" className="btn btn-red">{copy.LinkApplyForFinance}{" "}<Icon name="right" />
              </Link>
              <small>Finance subject to status and affordability.</small>
            </div>
          </div>
        </div>
      </section>

      <ValuationSection copy={copy} />

      <section className="sec" id="styles">
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="tag">{copy.spanShopByStyle}</span>
              <h2 className="disp">{copy.h2PickYour}{" "}<em>{copy.emRide}</em>
              </h2>
            </div>
            <Link href="/used-bikes" className="lnk">{copy.LinkAllMotorbikes}{" "}<Icon name="right" />
            </Link>
          </div>
          <div className="styles2">
            {styles.map((s) => (
              <Link key={s.key} href={`/used-bikes?style=${s.key}`} className="sty2">
                <span className="si">
                  <img src={`/assets/images/${s.img}`} alt="" loading="lazy" />
                </span>
                <b>{s.label}</b>
                <small>{copy.smallViewBikes}{" "}<Icon name="right" />
                </small>
              </Link>
            ))}
          </div>
          <div className="styles-cta">
            <Link href="/used-bikes" className="btn btn-ink">{copy.LinkBrowseAllMotorbikes}{" "}<Icon name="right" />
            </Link>
          </div>
        </div>
      </section>

      <section className="sec paper why2" id="why">
        <div className="wrap">
          <div className="sh why-h">
            <div>
              <span className="tag">{copy.spanWhyGearUp}</span>
              <h2 className="disp">{copy.h2BuyingMade}{" "}<em>{copy.emSimple}</em>
              </h2>
            </div>
          </div>
          <div className="why-g">
            {why.map((w) => (
              <div key={w.word} className="why-i">
                <span className="ico">
                  <img src={`/assets/images/icons/${w.icon}`} alt="" />
                </span>
                <h3>{copy.h3GearUp}{" "}<b>{w.word}</b>
                </h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="tag">{copy.spanCompare}</span>
              <h2 className="disp">{copy.h2BuyItRight}{" "}<em>{copy.emTheFirstTime}</em>
              </h2>
              <p>{copy.pACheapPrivateSaleCanCostYouMoreHere}</p>
            </div>
            <Link href="/about" className="btn btn-ink">{copy.LinkAboutGearUp}{" "}<Icon name="right" />
            </Link>
          </div>
          <div className="compare-wrap" style={{ overflowX: 'auto' }}>
            <table className="compare">
              <thead>
                <tr>
                  <th>{copy.thWhatYouGet}</th>
                  <th className="us">{copy.thGearUp}</th>
                  <th>{copy.thPrivateSeller}</th>
                  <th>{copy.thOnlineClassifieds}</th>
                </tr>
              </thead>
              <tbody>
                {compare.map(([feature, priv, online]) => (
                  <tr key={feature}>
                    <td>{feature}</td>
                    <td className="us">
                      <Tick value={true} />
                    </td>
                    <td>
                      <Tick value={priv} />
                    </td>
                    <td>
                      <Tick value={online} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="insp-band">
        <div className="ib-img">
          <img src="/assets/images/lifestyle/mechanic-engine.webp" alt="Close-up of engine valve train" />
        </div>
        <div className="ib-body">
          <span className="sh">
            <span className="tag">{copy.spanInsideTheWorkshop}</span>
          </span>
          <h2 className="disp" style={{ fontSize: 64, marginTop: 12 }}>{copy.h2BikePreparation}</h2>
          <p className="muted" style={{ fontSize: 17, marginTop: 14, maxWidth: 520 }}>{copy.pAskOurTeamAboutTheInspectionServiceHistoryAnd}</p>
          <Link href="/contact" className="lnk" style={{ marginTop: 26 }}>{copy.LinkContactTheWorkshop}{" "}<Icon name="right" />
          </Link>
        </div>
      </section>

      <section className="wty2" id="warranty">
        <div className="w2-top">
          <div>
            <span className="sh">
              <span className="tag" style={{ background: 'var(--red)' }}>{copy.spanGearUpWarranty}</span>
            </span>
            <h2 className="disp">{copy.h2PeaceOfMind}<br />
              <em>{copy.emComesStandard}</em>
            </h2>
            <p>{copy.pEveryBikeLeavesUsWith30DaysCoverSelected}</p>
            <div className="note">
              <span>{copy.span3MonthsWarrantyFree}</span>{copy.divSpotThisBadgeOnABikeExtraCoverIs}</div>
            <Link href="/warranty" className="btn btn-white mt2">{copy.LinkWarrantyExplained}{" "}<Icon name="right" />
            </Link>
          </div>
          <div className="tiers">
            {warrantyTiers.map((t) => (
              <div key={`${t.n}${t.unit}`} className={t.on ? 'tier on' : 'tier'}>
                <b>{t.n}</b>
                <i>{t.unit}</i>
                <small>{t.note}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="w2-hist">
          <div>
            <h3 className="disp">{copy.h3BikeHistoryChecks}</h3>
            <p>{copy.pEveryBikeIsCheckedOnItsRegistrationBeforeIt}</p>
          </div>
          <div className="hchecks">
            {[copy.historyTheft, copy.historyScrap, copy.historyWriteOff, copy.historyFinance].map((c) => (
              <span key={c}>
                <Icon name="doc" />
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="tag">{copy.spanInTheShowroom}</span>
              <h2 className="disp">{copy.h2SeeIt}{" "}<em>{copy.emBefore}</em>{" "}{copy.h2YouBuy}</h2>
              <p>{copy.pEveryBikeIsPhotographedInDetailWithCloseUps}</p>
            </div>
            <Link href="/contact" className="btn btn-ink">
              <Icon name="chat" />{copy.LinkBookAVideoCall}</Link>
          </div>
          <div className="vids">
            {bikes.slice(0, 5).map((b) => (
              <Link key={b.slug} href={`/used-bikes/${b.slug}`} className={b.cutout ? 'vid cut' : 'vid'}>
                <img src={b.cutout ?? b.image} alt="" />
                <span className="dur">{b.detail?.video ? 'Video' : `${b.detail?.gallery.length ?? 1} photos`}</span>
                {b.detail?.video && (
                  <span className="pl">
                    <Icon name="play" />
                  </span>
                )}
                <span>
                  <b>
                    {b.year} {b.make} {b.model}
                  </b>
                  <small>
                    {b.mileage.toLocaleString('en-GB')}{" "}{copy.smallMiles}{" "}{gbp(b.price)}
                  </small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="fin" id="finance">
        <div className="fin-img">
          <img src="/assets/images/lifestyle/rider-helmet-leather.webp" alt="Rider in a helmet and leather jacket on a motorbike" />
        </div>
        <div className="fin-body">
          <span className="sh">
            <span className="tag" style={{ background: 'var(--red)' }}>{copy.spanFinance}</span>
          </span>
          <h2 className="disp">{copy.h2YourBike}<br />
            <em>{copy.emYourBudget}</em>
          </h2>
          <p>{copy.pSpreadTheCostOver2To5YearsGood}</p>
          <FinanceSlider />
          <p className="rep">
            Representative example: cash price £6,495, deposit £0, 48 monthly payments of £191.77, total payable £9,204.73, 19.9% APR
            representative. Finance subject to status and affordability.
          </p>
        </div>
      </section>

      <section className="sec paper">
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="tag">{copy.spanReviews}</span>
              <h2 className="disp">{copy.h2DonTTake}{" "}<em>{copy.emOurWord}</em>{" "}{copy.h2ForIt}</h2>
              <div className="tpbar">
                <Stars {...tpStars} />
                <span>
                  <b>{tpWord(tp.rating)}</b> · {tp.rating}{" "}{copy.spanOutOf5From}{" "}{tp.count}{" "}{copy.spanReviewsOnTrustpilot}</span>
              </div>
            </div>
            <Link href="/about#reviews" className="lnk">{copy.LinkReadEveryReview}{" "}<Icon name="right" />
            </Link>
          </div>
          {reviews.length > 0 && (
            <div className="revs">
              <article className="rq">
                <Stars full={reviews[0].rating} />
                <p>{reviews[0].body}</p>
                <footer>
                  <b>{reviews[0].author}</b> · {reviewDate(reviews[0].date)} · {reviews[0].source}
                </footer>
              </article>
              <div className="rsm">
                {reviews.slice(1, 3).map((r) => (
                  <article key={r.id} className="rs">
                    <Stars full={r.rating} />
                    <p>{r.body}</p>
                    <footer>
                      <b>{r.author}</b> · {reviewDate(r.date)} · {r.source}
                    </footer>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="sec" id="more">
        <div className="wrap">
          <div className="duo">
            <Link href="/accessories" className="dt">
              <img src="/assets/images/lifestyle/rider-full-kit-sportsbike.webp" alt="Rider in full kit on a sportsbike" />
              <h3>{copy.h3KitUp}<br />{copy.h3ForTheRoad}</h3>
              <p>{copy.pHelmetsJacketsGlovesLocksAndPartsPostedAnywhereIn}</p>
              <span className="btn btn-red">{copy.spanShopAccessories}{" "}<Icon name="right" />
              </span>
            </Link>
            <Link href="/workshop" className="dt">
              <img src="/assets/images/lifestyle/headlight-closeup.webp" alt="Close-up of a motorbike headlight" />
              <h3>{copy.h3Workshop}<br />{copy.h3MOT}</h3>
              <p>{copy.pServicingMOTsAndRepairsOnAllMakesByThe}</p>
              <span className="btn btn-white">{copy.spanBookAService}{" "}<Icon name="right" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="sec paper">
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,.8fr) minmax(0,1.2fr)', gap: 50 }} id="faqgrid">
          <div>
            <span className="sh">
              <span className="tag">{copy.spanFAQs}</span>
            </span>
            <h2 className="disp" style={{ fontSize: 64, marginTop: 12 }}>{copy.h2GoodTo}{" "}<em style={{ fontStyle: 'normal', color: 'var(--red)' }}>{copy.emKnow}</em>
            </h2>
            <p className="muted" style={{ marginTop: 12, fontSize: 17 }}>{copy.pTheQuestionsWeGetAskedMostAnythingElseJust}</p>
            <Link href="/faq" className="btn btn-ink mt2">{copy.LinkAllFAQs}{" "}<Icon name="right" />
            </Link>
          </div>
          <FaqList section="home" openFirst />
        </div>
      </section>

      <section className="alertband" id="alerts">
        <div className="wrap">
          <div>
            <h2 className="disp">{copy.h2NotFound}{" "}<em>{copy.emTheOne}</em>{" "}{copy.h2Yet}</h2>
            <p>{copy.pTellUsWhatYouAreAfterWeWillMessage}</p>
          </div>
          <AlertForm />
        </div>
      </section>

      <ScrollReveal selector=".why-i, .budget .bud, .stock .bc, .tiers .tier" />
      <RideIn selector=".styles2" />
    </>
  );
}
