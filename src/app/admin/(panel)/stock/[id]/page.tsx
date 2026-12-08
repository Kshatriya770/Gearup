import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BikeForm, type BikeFormValues } from '@/components/admin/BikeForm';
import { BikeMoneyPanels } from '@/components/admin/BikeMoneyPanels';
import { BikeTabs, type BikeTab } from '@/components/admin/BikeTabs';
import { bikeMoney, bikeWarnings, type InsightInput } from '@/lib/bike-insights';
import { HistoryCheckPanel } from '@/components/admin/HistoryCheckPanel';
import { CutoutManager } from '@/components/admin/CutoutManager';
import { MediaGuide } from '@/components/admin/MediaGuide';
import { PhotoManager } from '@/components/admin/PhotoManager';
import { VideoManager } from '@/components/admin/VideoManager';
import { staffVideoMaxBytes } from '@/server/services/staff-media';
import { db } from '@/server/db';
import { oneAutoConfigured, oneAutoLive } from '@/server/services/one-auto';
import { requireStaff } from '@/server/auth';

import { recordDate, stockDays } from '@/lib/stock-records';
import { RelatedOrders } from '@/components/admin/RelatedOrders';
import { LeadsTable } from '@/components/admin/LeadsTable';
import { RecordActivity } from '@/components/admin/RecordActivity';

export const metadata: Metadata = { title: 'Edit bike' };

const ymd = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : null);

// which tab fixes each warning
const warningTab: Record<string, BikeTab> = { photos: 'media', mot: 'details', reg: 'details', check: 'checks', margin: 'money', purchase: 'money', description: 'advert', hidden: 'advert', aged: 'advert' };
const pounds = (pence: number) => (pence / 100).toLocaleString('en-GB', { style: 'currency', currency: 'GBP' });

const statusLabel: Record<string, string> = {
  draft: 'Draft',
  in_preparation: 'In preparation',
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
  archived: 'Archived',
};

export default async function EditBikePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireStaff();
  const { id } = await params;
  const { created } = await searchParams;
  const bike = await db.bike.findUnique({
    where: { id },
    include: {
      photos: { orderBy: { sortOrder: 'asc' } },
      history: { orderBy: { sortOrder: 'asc' } },
      acquisition: true,
      _count: { select: { leads: true, orders: true } },
      costs: { orderBy: { incurredAt: 'asc' } },
      buyer: true,
      checks: { orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, createdAt: true, clear: true, live: true, registration: true } },
    },
  });
  if (!bike) notFound();

  const videoMaxBytes = await staffVideoMaxBytes();
  const values: BikeFormValues = {
    id: bike.id,
    registration: bike.registration,
    vin: bike.vin,
    make: bike.make,
    model: bike.model,
    variant: bike.variant,
    year: bike.year,
    plate: bike.plate,
    condition: bike.condition,
    mileage: bike.mileage,
    engineCc: bike.engineCc,
    style: bike.style,
    colour: bike.colour,
    licence: bike.licence,
    fuel: bike.fuel,
    gearbox: bike.gearbox,
    owners: bike.owners,
    keys: bike.keys,
    motExpiry: ymd(bike.motExpiry),
    hpiClearAt: ymd(bike.hpiClearAt),
    hpiReference: bike.hpiReference,
    inspectionCompletedAt: ymd(bike.inspectionCompletedAt),
    inspectionReference: bike.inspectionReference,
    showroomLocation: bike.showroomLocation,
    deliveryAvailable: bike.deliveryAvailable,
    pricePounds: bike.price / 100,
    wasPricePounds: bike.wasPrice ? bike.wasPrice / 100 : null,
    status: bike.status,
    visible: bike.visible,
    featured: bike.featured,
    publishChannels: bike.publishChannels,
    freeWarrantyMonths: bike.freeWarrantyMonths,
    freeWarrantyValuePounds: bike.freeWarrantyValue ? bike.freeWarrantyValue / 100 : null,
    showWarrantyBadge: bike.showWarrantyBadge,
    showA2Badge: bike.showA2Badge,
    flagText: bike.flagText,
    headline: bike.headline,
    description: bike.description,
    features: bike.features,
    highlights: bike.highlights,
    specText: ((bike.specRows as [string, string][] | null) ?? []).map(([k, v]) => `${k}: ${v}`).join('\n'),
    historyText: bike.history.map((h) => (h.note ? `${h.title} | ${h.note}` : h.title)).join('\n'),
    seoTitle: bike.seoTitle,
    seoDescription: bike.seoDescription,
  };

  const photos = (kind: 'main' | 'detail' | 'receipt') =>
    bike.photos.filter((p) => p.kind === kind).map((p) => ({ id: p.id, url: p.url, caption: p.caption }));
  const onSite = bike.visible && (bike.status === 'available' || bike.status === 'reserved');
  const now = new Date();
  const insight: InsightInput = {
    status: bike.status,
    visible: bike.visible,
    registration: bike.registration,
    mainPhotos: photos('main').length,
    description: bike.description,
    price: bike.price,
    purchasePrice: bike.acquisition?.purchasePrice ?? null,
    costs: bike.costs.reduce((sum, c) => sum + c.amount, 0),
    soldPrice: bike.soldPrice,
    motExpiry: bike.motExpiry,
    lastCheck: bike.checks[0] ?? null,
    hpiClearAt: bike.hpiClearAt,
    createdAt: bike.createdAt,
    purchasedAt: bike.acquisition?.purchasedAt,
    soldAt: bike.soldAt,
  };
  const money = bikeMoney(insight);
  const warnings = bikeWarnings(insight, now);
  const lifecycle = [
    { label: 'Purchased', date: bike.acquisition?.purchasedAt },
    { label: 'First on sale', date: bike.publishedAt },
    { label: 'Reserved', date: bike.reservedAt },
    { label: 'Sold', date: bike.soldAt },
  ];
  const next = warnings[0];
  const counts: Partial<Record<BikeTab, number>> = { related: bike._count.leads + bike._count.orders };
  for (const w of warnings) counts[warningTab[w.key]] = (counts[warningTab[w.key]] ?? 0) + 1;
  const cover = photos('main')[0]?.url;
  const days = stockDays({ ...bike, purchasedAt: bike.acquisition?.purchasedAt }, now);
  const facts: [string, string, string?][] = [
    [bike.status === 'sold' ? 'Sold for' : 'Asking price', bike.status === 'sold' && bike.soldPrice == null ? 'Not recorded' : pounds(money.sellPrice)],
    ['Total cost', money.totalCost == null ? 'Not recorded' : pounds(money.totalCost), money.totalCost == null ? 'muted' : undefined],
    ['Margin before VAT', money.margin == null ? '–' : `${pounds(money.margin)}${money.marginPct != null ? ` (${money.marginPct}%)` : ''}`, money.margin != null && money.margin < 0 ? 'neg' : money.margin != null ? 'pos' : 'muted'],
    ['Days in stock', days == null ? 'Not recorded' : String(days), days != null && days >= 60 && bike.status !== 'sold' ? 'neg' : undefined],
    ['Mileage', `${bike.mileage.toLocaleString('en-GB')} miles`],
    ['Engine', `${bike.engineCc}cc${bike.gearbox ? ` · ${bike.gearbox.split(',')[0]}` : ''}`],
    ['MOT', bike.motExpiry ? bike.motExpiry.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not recorded', bike.motExpiry ? undefined : 'muted'],
    ['Showroom', bike.showroomLocation],
  ];

  return (
    <>
      <header className="adm-head">
        <div>
          <Link href="/admin/stock" className="adm-back">
            ← Stock
          </Link>
          <h1>
            {bike.year} {bike.make} {bike.model}
          </h1>
          <p className="adm-muted">
            <span className={`adm-pill s-${bike.status}`}>{statusLabel[bike.status]}</span>{' '}
            {bike.registration && <span className="dms-plate">{bike.registration}</span>}{' '}
            {onSite ? 'Visible in the website catalogue' : 'Hidden from the website catalogue'}
          </p>
        </div>
        <div className="adm-head-acts">
          {onSite && (
            <a href={`/used-bikes/${bike.slug}`} target="_blank" rel="noopener" className="adm-btn adm-btn-line">
              View on website ↗
            </a>
          )}
          <a href={`/admin/print/${bike.id}`} target="_blank" rel="noopener" className="adm-btn adm-btn-line">
            Print bike (A4 + QR)
          </a>
        </div>
      </header>
      {created && <p className="adm-notice">Bike created. Now add photos below, then set the status to Available when it&apos;s ready to go live.</p>}

      <BikeTabs initial={created ? 'media' : 'overview'} counts={counts}>
      <div data-tab="overview" className="dms-stack">
      {next && <div className={'dms-next ' + next.level}><div><small>Next action</small><b>{next.text}</b></div><a className="adm-btn adm-btn-sm adm-btn-line" href={'#' + warningTab[next.key]}>Review this item →</a></div>}
      <section className="adm-card dms-record">
        <div className="dms-record-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cover ? <img src={cover} alt="" className="dms-record-img" /> : <a href="#media" className="dms-record-img dms-record-noimg">Add photos</a>}
          <dl className="dms-facts">
            {facts.map(([k, v, tone]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className={tone}>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ol className="dms-lifecycle" aria-label="Recorded stock dates">
          {lifecycle.map(event => <li key={event.label} className={event.date ? 'done' : undefined}>
            <span aria-hidden="true">{event.date ? '✓' : '○'}</span><b>{event.label}</b><small>{recordDate(event.date)}</small>
          </li>)}
        </ol>
        <p className="adm-muted dms-ledger-note">{bike.acquisition ? 'Stock age starts on the recorded purchase date.' : 'Purchase date is missing; stock age starts when this record was added.'} {bike.status === 'sold' ? 'Stock age stops on the recorded sale date.' : ''} Margin uses recorded purchase and additional costs, before VAT adjustments.</p>
        {warnings.length > 0 ? (
          <div className="dms-todo">
            <b>Needs attention</b>
            {warnings.map((w) => (
              <a key={w.key} href={`#${warningTab[w.key]}`} className={`dms-warn ${w.level}`}>
                {w.text}
              </a>
            ))}
          </div>
        ) : (
          ['sold', 'archived'].includes(bike.status) ? null : <div className="dms-todo"><span className="dms-ok">Everything is in place for this bike</span></div>
        )}
      </section>

      <div className="dms-overview-grid">
        <section className="adm-card adm-sec"><div className="adm-sec-head"><h2>Purchase record</h2><a href="#money" className="adm-link">Edit purchase</a></div>
          <dl className="dms-detail-list"><div><dt>Bought from</dt><dd>{bike.acquisition?.sellerName || 'Not recorded'}</dd></div><div><dt>Source</dt><dd>{bike.acquisition?.source.replaceAll('_', ' ') || 'Not recorded'}</dd></div><div><dt>Purchase date</dt><dd>{recordDate(bike.acquisition?.purchasedAt)}</dd></div><div><dt>Purchase amount</dt><dd>{bike.acquisition ? pounds(bike.acquisition.purchasePrice) : 'Not recorded'}</dd></div></dl>
          {bike.acquisition?.notes && <p className="dms-record-note">{bike.acquisition.notes}</p>}
        </section>
        <section className="adm-card adm-sec"><h2>Connected records</h2><div className="dms-connected">
          <a href="#related"><b>{bike._count.leads}</b><span>Enquiries & viewing requests</span><span aria-hidden="true">↗</span></a>
          <a href="#related"><b>{bike._count.orders}</b><span>Reservations & orders</span><span aria-hidden="true">↗</span></a>
          {bike.buyer && <Link className="adm-link" href={'/admin/customers/' + bike.buyer.id}>Buyer: {[bike.buyer.firstName, bike.buyer.lastName].filter(Boolean).join(' ')} →</Link>}
        </div></section>
      </div>
      </div>
      <div data-tab="related" className="dms-stack">
        <section><h2 className="adm-h2">Enquiries & viewing requests ({bike._count.leads})</h2><LeadsTable where={{ bikeId: bike.id }} now={now.getTime()} limit={30} emptyText="No enquiries are linked to this bike." /></section>
        <section><h2 className="adm-h2">Reservations & orders ({bike._count.orders})</h2><RelatedOrders where={{ bikeId: bike.id }} /></section>
      </div>
      <section data-tab="activity" className="adm-card adm-sec"><h2>Recent stock activity</h2><p className="adm-muted">Latest recorded updates for this bike. Times are UK local time.</p><RecordActivity bikeId={bike.id} /></section>
        <div data-tab="media" className="dms-stack">
          <MediaGuide videoMaxBytes={videoMaxBytes} open={Boolean(created)} />
          <PhotoManager bikeId={bike.id} kind="main" photos={photos('main')} />
          <VideoManager maxBytes={videoMaxBytes} bikeId={bike.id} videoUrl={bike.videoUrl} />
          <CutoutManager bikeId={bike.id} url={bike.cutoutUrl} />
          <PhotoManager bikeId={bike.id} kind="detail" photos={photos('detail')} />
          <PhotoManager bikeId={bike.id} kind="receipt" photos={photos('receipt')} />
        </div>
        <div data-tab="checks">
          <HistoryCheckPanel
            bikeId={bike.id}
            registration={bike.registration}
            connected={oneAutoConfigured()}
            live={oneAutoLive()}
            checks={bike.checks.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() }))}
          />
        </div>
        <BikeForm mode="edit" values={values} />
        <div data-tab="money" className="dms-money">
          <BikeMoneyPanels
            bikeId={bike.id}
            pricePence={bike.price}
            status={bike.status}
            acquisition={
              bike.acquisition
                ? {
                    source: bike.acquisition.source,
                    purchasePrice: bike.acquisition.purchasePrice,
                    purchasedAt: ymd(bike.acquisition.purchasedAt) ?? '',
                    sellerName: bike.acquisition.sellerName,
                    vatType: bike.acquisition.vatType,
                    notes: bike.acquisition.notes,
                  }
                : null
            }
            costs={bike.costs.map((c) => ({ id: c.id, category: c.category, amount: c.amount, note: c.note, incurredAt: ymd(c.incurredAt) ?? '', versionDate: c.incurredAt.toISOString() }))}
            sold={{
              soldPrice: bike.soldPrice,
              soldAt: ymd(bike.soldAt),
              buyer: bike.buyer ? [bike.buyer.firstName, bike.buyer.lastName].filter(Boolean).join(' ') : null,
            }}
          />
        </div>
      </BikeTabs>
    </>
  );
}
