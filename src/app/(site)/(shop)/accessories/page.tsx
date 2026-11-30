import { getPageContent } from '@/server/services/page-content';
/* eslint-disable @next/next/no-img-element -- images sized by the page CSS */
import type { Metadata } from 'next';
import { pageMetadata } from '@/server/services/cms';
import Link from 'next/link';
import { ShopGrid, type ShopProduct } from '@/components/shop/ShopGrid';
import { Icon } from '@/components/ui/Icon';
import { loadShop } from '@/server/services/shop';
import '@/styles/pages/accessories.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/accessories', {
    title: 'Motorcycle Accessories',
    description: 'Explore our listed motorcycle accessories or contact GearUp to ask about current sizes, prices and availability.',
  });
}

export default async function AccessoriesPage() {
  const copy = await getPageContent('accessories');
  const { products, categories } = await loadShop();
  const shop: ShopProduct[] = products
    .filter((p) => p.variants.length > 0)
    .map((p) => ({
      slug: p.slug, name: p.name, brand: p.brand, image: p.images[0] ?? null,
      meta: p.meta, flagText: p.flagText, rating: p.rating, reviewCount: p.reviewCount,
      category: p.category?.slug ?? null, popularity: p.popularity, createdAt: new Date(p.createdAt).getTime(),
      variants: p.variants.map((v) => ({ id: v.id, name: v.name, price: v.price, wasPrice: v.wasPrice, stock: v.stockQty })),
    }));

  return (
    <>
      <section className="phero acc-hero img-right">
        <div className="slab" aria-hidden="true" />
        <div className="wrap">
          <div>
            <div className="crumbs"><Link href="/">{copy.LinkHome}</Link><span className="s">/</span><span>{copy.spanAccessories}</span></div>
            <h1 className="disp">{copy.h1KitUp}{" "}<em>{copy.emForTheRoad}</em></h1>
            <p className="lede">{copy.pLookingForRidingGearOrAccessoriesBrowseOurListed}</p>
            <div className="ctas">
              {shop.length ? <a href="#shop" className="btn btn-red">{copy.aBrowseAccessories}{" "}<Icon name="right" /></a> : <Link href="/contact" className="btn btn-red">{copy.LinkAskAboutAccessories}{" "}<Icon name="right" /></Link>}
              <Link href="/basket" className="btn btn-ghost"><Icon name="bag" />{" "}{copy.LinkViewBasket}</Link>
            </div>
          </div>
          <div className="pimg">
            <img className="a" src="/assets/images/accessories/helmet-full-face.webp" alt="Example of a full-face motorcycle helmet" />
            <img className="b" src="/assets/images/accessories/gloves-summer.webp" alt="Example of motorcycle gloves" />
          </div>
        </div>
      </section>
      <section className="sec" id="shop" style={{ paddingTop: 40 }}>
        <div className="wrap">
          {shop.length ? <ShopGrid products={shop} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} /> : (
            <div className="notice prose">
              <h2>{copy.h2AskUsAboutCurrentAvailability}</h2>
              <p>{copy.pThereAreNoAccessoriesListedForOnlinePurchaseAt}</p>
              <Link href="/contact" className="btn btn-red">{copy.LinkContactTheTeam}{" "}<Icon name="right" /></Link>
            </div>
          )}
        </div>
      </section>
      <section className="sec dark">
        <div className="wrap sh">
          <div><span className="tag">{copy.spanKitForYourBike}</span><h2 className="disp">{copy.h2FindTheRight}{" "}<em>{copy.emRidingGear}</em></h2><p>{copy.pTellUsWhatYouRideAndWhatYouAre}</p></div>
          <Link href="/contact" className="btn btn-white">{copy.LinkMakeAnEnquiry}{" "}<Icon name="right" /></Link>
        </div>
      </section>
    </>
  );
}
