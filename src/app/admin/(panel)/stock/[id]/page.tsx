import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BikeForm, type BikeFormValues } from '@/components/admin/BikeForm';
import { BikeMoneyPanels } from '@/components/admin/BikeMoneyPanels';
import { BikeTabs, type BikeTab } from '@/components/admin/BikeTabs';
import { bikeMoney, bikeSteps, bikeWarnings, daysBetween, type InsightInput } from '@/lib/bike-insights';
import { HistoryCheckPanel } from '@/components/admin/HistoryCheckPanel';
import { CutoutManager } from '@/components/admin/CutoutManager';
import { MediaGuide } from '@/components/admin/MediaGuide';
import { PhotoManager } from '@/components/admin/PhotoManager';
import { VideoManager } from '@/components/admin/VideoManager';
import { staffVideoMaxBytes } from '@/server/services/staff-media';
import { db } from '@/server/db';
import { oneAutoConfigured, oneAutoLive } from '@/server/services/one-auto';
import { requireStaff } from '@/server/auth';

export const metadata: Metadata = { title: 'Edit bike' };

const ymd = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : null);

// which tab fixes each warning
const warningTab: Record<string, BikeTab> = { photos: 'media', mot: 'details', reg: 'details', check: 'checks', margin: 'money', purchase: 'money', description: 'advert', hidden: 'advert', aged: 'advert' };
const pounds = (pence: number) => `${pence < 0 ? '-' : ''}£${Math.abs(Math.round(pence / 100)).toLocaleString('en-GB')}`;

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
  };
  const money = bikeMoney(insight);
  const warnings = bikeWarnings(insight, now);
  const steps = bikeSteps(insight);
  const counts: Partial<Record<BikeTab, number>> = {};
  for (const w of warnings) counts[warningTab[w.key]] = (counts[warningTab[w.key]] ?? 0) + 1;
  const cover = photos('main')[0]?.url;
  const days = daysBetween(bike.createdAt, now);
  const facts: [string, string, string?][] = [
    [bike.status === 'sold' ? 'Sold for' : 'Asking price', pounds(money.sellPrice)],
    ['Total cost', money.totalCost == null ? 'Not recorded' : pounds(money.totalCost), money.totalCost == null ? 'muted' : undefined],
    ['Margin', money.margin == null ? '–' : `${pounds(money.margin)}${money.marginPct != null ? ` (${money.marginPct}%)` : ''}`, money.margin != null && money.margin < 0 ? 'neg' : money.margin != null ? 'pos' : 'muted'],
    ['Days in stock', String(days), days >= 60 && bike.status !== 'sold' ? 'neg' : undefined],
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
            {onSite ? 'Live on the website' : 'Not on the website. Set status to Available and switch on Website under "Price & advert".'}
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
        <ol className="dms-steps" aria-label="Progress from bought to sold">
          {steps.map((st) => (
            <li key={st.key} className={st.done ? 'done' : undefined}>
              <span aria-hidden="true">{st.done ? '✓' : ''}</span>
              {st.label}
              <span className="sr-only">{st.done ? ' (done)' : ' (to do)'}</span>
            </li>
          ))}
        </ol>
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

      <BikeTabs initial={created ? 'media' : 'details'} counts={counts}>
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
            costs={bike.costs.map((c) => ({ id: c.id, category: c.category, amount: c.amount, note: c.note, incurredAt: ymd(c.incurredAt) ?? '' }))}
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
