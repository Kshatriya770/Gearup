import type { Metadata } from 'next';
import Link from 'next/link';
import { StockRow, type StockRowData } from '@/components/admin/StockRow';
import { bikeMoney, bikeWarnings } from '@/lib/bike-insights';
import { gbp } from '@/lib/format';
import { db } from '@/server/db';
import { insightSelect, toInsight } from '@/server/services/stock-insights';
import { requireStaff } from '@/server/auth';

import { stockDays } from '@/lib/stock-records';

export const metadata: Metadata = { title: 'Stock' };

const views = [
  ['all', 'All stock'],
  ['sale', 'For sale'],
  ['prep', 'In preparation'],
  ['reserved', 'Reserved'],
  ['draft', 'Draft'],
  ['sold', 'Sold'],
  ['attention', 'Needs attention'],
  ['aged', '60+ days'],
] as const;
type View = (typeof views)[number][0];

const sorts = [
  ['newest', 'Newest first'],
  ['oldest', 'Longest in stock'],
  ['price-high', 'Price: high to low'],
  ['price-low', 'Price: low to high'],
  ['margin', 'Margin: high to low'],
] as const;

const inView: Record<View, (b: StockRowData) => boolean> = {
  all: () => true,
  sale: (b) => b.status === 'available',
  prep: (b) => b.status === 'in_preparation',
  reserved: (b) => b.status === 'reserved',
  draft: (b) => b.status === 'draft',
  sold: (b) => b.status === 'sold',
  attention: (b) => b.warnings.length > 0,
  aged: (b) => b.warnings.some(w => w.key === 'aged'),
};

type Params = { show?: string; showroom?: string; view?: string; q?: string; sort?: string };

/** The stock book: every bike with its price, margin, days in stock, channels and what still needs doing. */
export default async function StockPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireStaff();
  const params = await searchParams;
  const archived = params.show === 'archived';
  const showroom = params.showroom ?? '';
  const view: View = views.some(([v]) => v === params.view) ? (params.view as View) : 'all';
  const sort = sorts.some(([s]) => s === params.sort) ? params.sort! : 'newest';
  const q = (params.q ?? '').trim();
  const now = new Date();

  const [rows, locations] = await Promise.all([
    db.bike.findMany({
      where: {
        status: archived ? 'archived' : { not: 'archived' },
        ...(showroom ? { showroomLocation: showroom } : {}),
      },
      orderBy: [{ createdAt: 'desc' }],
      select: {
        ...insightSelect,
        id: true,
        slug: true,
        year: true,
        make: true,
        model: true,
        variant: true,
        mileage: true,
        showroomLocation: true,
        publishChannels: true,
        photos: { where: { kind: 'main' }, orderBy: { sortOrder: 'asc' }, take: 1, select: { url: true } },
      },
    }),
    db.bike.findMany({ distinct: ['showroomLocation'], select: { showroomLocation: true }, orderBy: { showroomLocation: 'asc' } }),
  ]);

  const all: StockRowData[] = rows.map((b) => {
    const insight = toInsight(b);
    const money = bikeMoney(insight);
    return {
      id: b.id,
      slug: b.slug,
      name: `${b.year} ${b.make} ${b.model}`,
      variant: b.variant,
      registration: b.registration,
      showroomLocation: b.showroomLocation,
      image: b.photos[0]?.url ?? null,
      pricePounds: b.price / 100,
      status: b.status,
      visible: b.visible,
      mileage: b.mileage,
      daysInStock: stockDays(insight, now),
      createdAt: b.createdAt.getTime(),
      channels: b.publishChannels,
      totalCostPence: money.totalCost,
      marginPence: money.margin,
      marginPct: money.marginPct,
      warnings: bikeWarnings(insight, now),
    };
  });

  const needle = q.toLowerCase().replace(/\s+/g, '');
  const matches = (b: StockRowData) => !needle || `${b.name}${b.variant ?? ''}${b.registration ?? ''}`.toLowerCase().replace(/\s+/g, '').includes(needle);
  const searched = all.filter(matches);
  const bikes = searched.filter(inView[view]).sort((a, b) => {
    if (sort === 'oldest') return (b.daysInStock ?? -1) - (a.daysInStock ?? -1);
    if (sort === 'price-high') return b.pricePounds - a.pricePounds;
    if (sort === 'price-low') return a.pricePounds - b.pricePounds;
    if (sort === 'margin') return (b.marginPence ?? -Infinity) - (a.marginPence ?? -Infinity);
    return b.createdAt - a.createdAt;
  });

  // summary of the stock on hand (not sold), whatever the filter
  const onHand = all.filter((b) => b.status !== 'sold');
  const value = onHand.reduce((s, b) => s + b.pricePounds, 0);
  const costed = onHand.filter((b) => b.totalCostPence != null);
  const cost = costed.reduce((s, b) => s + (b.totalCostPence ?? 0), 0) / 100;
  const profit = costed.reduce((s, b) => s + (b.marginPence ?? 0), 0) / 100;
  const dated = onHand.filter(b => b.daysInStock != null);
  const avgDays = dated.length ? Math.round(dated.reduce((s, b) => s + (b.daysInStock ?? 0), 0) / dated.length) : 0;
  const attention = all.filter((b) => b.warnings.length).length;

  const link = (next: Partial<Params>) => {
    const p = new URLSearchParams();
    const merged = { show: archived ? 'archived' : undefined, showroom: showroom || undefined, view: view === 'all' ? undefined : view, q: q || undefined, sort: sort === 'newest' ? undefined : sort, ...next };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/admin/stock?${s}` : '/admin/stock';
  };

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>{archived ? 'Archived bikes' : 'Stock'}</h1>
          <p className="adm-muted">
            Change the price or status and press Save: the website updates straight away.{' '}
            <Link href={archived ? '/admin/stock' : '/admin/stock?show=archived'} className="adm-link">
              {archived ? 'Back to stock' : 'Show archived'}
            </Link>
          </p>
        </div>
        <div className="adm-head-acts"><Link href="/admin/stock-book" className="adm-btn adm-btn-line">Stock book</Link><Link href="/admin/stock/new" className="adm-btn adm-btn-red">
          + Add bike
        </Link></div>
      </header>

      {!archived && (
        <section className="dms-summary" aria-label="Stock summary">
          <div>
            <small>Bikes in stock</small>
            <b>{onHand.length}</b>
          </div>
          <div>
            <small>Stock value (asking)</small>
            <b>{gbp(value)}</b>
          </div>
          <div>
            <small>Cost of stock</small>
            <b>{costed.length ? gbp(cost) : '–'}</b>
            {costed.length < onHand.length && <em>{onHand.length - costed.length} without a purchase price</em>}
          </div>
          <div>
            <small>Margin before VAT</small>
            <b className={profit < 0 ? 'neg' : undefined}>{costed.length ? gbp(profit) : '–'}</b>
          </div>
          <div>
            <small>Average days in stock</small>
            <b>{avgDays}</b>
          </div>
          <Link href={link({ view: 'attention' })} className={attention ? 'is-alert' : undefined}>
            <small>Needs attention</small>
            <b>{attention}</b>
          </Link>
        </section>
      )}

      <div className="dms-toolbar">
        {!archived && (
          <nav className="dms-views" aria-label="Filter stock">
            {views.map(([v, label]) => {
              const n = all.filter(matches).filter(inView[v]).length;
              return (
                <Link key={v} href={link({ view: v === 'all' ? undefined : v })} className={view === v ? 'on' : undefined} aria-current={view === v ? 'page' : undefined}>
                  {label} <i>{n}</i>
                </Link>
              );
            })}
          </nav>
        )}
        <form action="/admin/stock" className="dms-filters">
          {archived && <input type="hidden" name="show" value="archived" />}
          {view !== 'all' && <input type="hidden" name="view" value={view} />}
          <input type="search" name="q" defaultValue={q} placeholder="Search make, model or reg" aria-label="Search stock" />
          {locations.length > 1 && (
            <select name="showroom" defaultValue={showroom} aria-label="Showroom">
              <option value="">All showrooms</option>
              {locations.map(({ showroomLocation }) => (
                <option key={showroomLocation} value={showroomLocation}>
                  {showroomLocation}
                </option>
              ))}
            </select>
          )}
          <select name="sort" defaultValue={sort} aria-label="Sort">
            {sorts.map(([s, label]) => (
              <option key={s} value={s}>
                {label}
              </option>
            ))}
          </select>
          <button type="submit" className="adm-btn">
            Apply
          </button>
        </form>
      </div>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table dms-stock">
          <thead>
            <tr>
              <th>Bike</th>
              <th>Price</th>
              <th className="adm-num">Margin</th>
              <th className="adm-num">Days</th>
              <th>Status</th>
              <th>Advertised on</th>
              <th>Needs attention</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {!bikes.length && (
              <tr>
                <td colSpan={8} className="adm-muted">
                  {all.length ? 'No bikes match this filter.' : 'No bikes yet. Click "Add bike" to add your first one.'}
                </td>
              </tr>
            )}
            {bikes.map((b) => (
              <StockRow key={b.id} bike={b} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
