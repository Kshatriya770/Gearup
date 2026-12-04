import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { telHref, waHref } from '@/lib/cms';
import { money } from '@/lib/orders';
import { getBusiness } from '@/server/services/cms';

/** Shown instead of the card checkout while online payments are not switched on. */
export async function OfflineReserve({ bikeSlug, bikeName, deposit }: { bikeSlug?: string; bikeName?: string; deposit: number }) {
  const biz = await getBusiness();
  const what = bikeName ? `the ${bikeName}` : 'your order';
  const request = bikeSlug ? `/contact?bike=${encodeURIComponent(bikeSlug)}#enquiry` : '/contact#enquiry';
  return (
    <div className="formcard">
      <h2>{bikeName ? 'Reserve this bike with our team' : 'Order with our team'}</h2>
      <p>
        Online card payments are opening soon. To {bikeName ? 'reserve' : 'order'} {what} today, call or WhatsApp the showroom
        {bikeName ? ` and we will take the ${money(deposit)} deposit over the phone and take the bike off sale for you.` : ' and we will sort it for you.'}
      </p>
      <div className="inline-btns mt2">
        <a href={telHref(biz.phone)} className="btn btn-red">
          Call {biz.phone} <Icon name="right" />
        </a>
        <a href={waHref(biz.whatsapp)} className="btn btn-ink" target="_blank" rel="noopener">
          WhatsApp us
        </a>
        <Link href={request} className="btn btn-line">
          Send a request
        </Link>
      </div>
    </div>
  );
}
