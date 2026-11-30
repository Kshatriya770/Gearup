import { getServiceContent } from '@/server/services/cms';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { getBusiness, pageMetadata } from '@/server/services/cms';
import { telHref, waHref } from '@/lib/cms';
import '@/styles/pages/delivery.css';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/delivery', { title: 'Delivery and Collection', description: 'Arrange nationwide motorcycle delivery or collection from GearUp Motorcycles. Contact our team for a delivery quote and available dates.' });
}

export default async function DeliveryPage() {
  const content = await getServiceContent("delivery");
  const { copy } = content;
  const business = await getBusiness();
  return <div className="pg-delivery">
    <section className="phero">
      <div className="slab" aria-hidden="true" />
      <div className="wrap delivery-intro">
        <div className="crumbs"><Link href="/">Home</Link><span className="s">/</span><span>Delivery</span></div>
        <h1 className="disp">{copy.heroHeading}<br /><em>{copy.heroAccent}</em></h1>
        <p className="lede">{content.intro}</p>
{content.body && <p style={{ whiteSpace: "pre-line" }}>{content.body}</p>}
        <div className="ctas"><Link href="/contact#enquiry" className="btn btn-red">{copy.quoteButton} <Icon name="right" /></Link><a href={telHref(business.phone)} className="btn btn-ghost"><Icon name="phone" />{copy.phoneButton}</a></div>
      </div>
    </section>
    <section className="sec">
      <div className="wrap">
        <div className="delivery-options">
          <article><Icon name="truck" /><h2 className="disp">{copy.deliveryHeading}</h2><p>{copy.deliveryDetails}</p><Link href="/contact#enquiry" className="lnk">{copy.deliveryLink} <Icon name="right" /></Link></article>
          <article><Icon name="home" /><h2 className="disp">{copy.collectionHeading}</h2><p>{copy.collectionDetails}</p><Link href="/contact" className="lnk">{copy.collectionLink} <Icon name="right" /></Link></article>
        </div>
      </div>
    </section>
    <section className="sec paper">
      <div className="wrap delivery-questions">
        <h2 className="disp">{copy.faqHeading} <em>{copy.faqAccent}</em></h2>
        <div className="faq">
          <details><summary>{copy.costQuestion}</summary><p>{copy.costAnswer}</p></details>
          <details><summary>{copy.timingQuestion}</summary><p>{copy.timingAnswer}</p></details>
          <details><summary>{copy.tradeQuestion}</summary><p>{copy.tradeAnswerBeforeLink} <Link href="/part-exchange">{copy.tradeAnswerLink}</Link> {copy.tradeAnswerAfterLink}</p></details>
        </div>
        <a href={waHref(business.whatsapp)} className="btn btn-wa" target="_blank" rel="noopener"><Icon name="wa" />{copy.whatsappButton}</a>
      </div>
    </section>
  </div>;
}
