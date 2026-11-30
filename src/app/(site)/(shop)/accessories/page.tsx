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
            <div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Accessories</span></div>
            <h1 className="disp">Kit up <em>for the road</em></h1>
            <p className="lede">Looking for riding gear or accessories? Browse our listed range, or ask the team about the kit you need for your bike.</p>
            <div className="ctas">
              {shop.length ? <a href="#shop" className="btn btn-red">Browse accessories <Icon name="right" /></a> : <Link href="/contact" className="btn btn-red">Ask about accessories <Icon name="right" /></Link>}
              <Link href="/basket" className="btn btn-ghost"><Icon name="bag" /> View basket</Link>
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
              <h2>Ask us about current availability</h2>
              <p>There are no accessories listed for online purchase at the moment. Contact us with the item and size you need, and we can confirm availability and a price before you order.</p>
              <Link href="/contact" className="btn btn-red">Contact the team <Icon name="right" /></Link>
            </div>
          )}
        </div>
      </section>
      <section className="sec dark">
        <div className="wrap sh">
          <div><span className="tag">Kit for your bike</span><h2 className="disp">Find the right <em>riding gear.</em></h2><p>Tell us what you ride and what you are looking for. We will discuss sizes, suitability and the options available.</p></div>
          <Link href="/contact" className="btn btn-white">Make an enquiry <Icon name="right" /></Link>
        </div>
      </section>
    </>
  );
}
