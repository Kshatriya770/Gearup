import type { Metadata } from 'next';
import Link from 'next/link';
import { LeadsTable } from '@/components/admin/LeadsTable';
import { AGED_DAYS, bikeMoney, bikeWarnings } from '@/lib/bike-insights';
import { gbp } from '@/lib/format';
import { db } from '@/server/db';
import { insightSelect, toInsight } from '@/server/services/stock-insights';
import { requireStaff } from '@/server/auth';

const requestTime = () => Date.now();

import { stockDays } from '@/lib/stock-records';
import { RecordActivity } from '@/components/admin/RecordActivity';

export const metadata: Metadata = { title: 'Dashboard' };

const statusLabel: Record<string, string> = {
  draft: 'Draft',
  in_preparation: 'In prep',
  available: 'Available',
  reserved: 'Reserved',
  sold: 'Sold',
  archived: 'Archived',
};

/** Dealer dashboard: stock position, sales and enquiries at a glance, then the work to do. */
export default async function DashboardPage() {
  await requireStaff();
  const now = requestTime();
  const monthStart = new Date(now);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [byStatus, stockValue, newLeads, reserved, due, soldMonth, latest, onHand, soldBikes] = await Promise.all([
    db.bike.groupBy({ by: ['status'], _count: true }),
    db.bike.aggregate({ where: { status: { in: ['available', 'reserved'] } }, _sum: { price: true } }),
    db.lead.count({ where: { stage: 'new' } }),
    db.order.count({ where: { status: 'reserved' } }),
    db.lead.count({ where: { followUpAt: { lte: new Date(now) }, stage: { notIn: ['won', 'lost'] } } }),
    db.bike.count({ where: { status: 'sold', soldAt: { gte: monthStart } } }),
    db.bike.findMany({
      where: { status: { in: ['available', 'reserved', 'in_preparation'] } },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: { id: true, year: true, make: true, model: true, registration: true, price: true, status: true, createdAt: true, photos: { where: { kind: 'main' }, orderBy: { sortOrder: 'asc' }, take: 1, select: { url: true } } },
    }),
    db.bike.findMany({
      where: { status: { in: ['draft', 'in_preparation', 'available', 'reserved'] } },
      orderBy: { createdAt: 'asc' },
      select: { ...insightSelect, id: true, year: true, make: true, model: true },
    }),
    db.bike.findMany({
      where: { status: 'sold', soldAt: { gte: monthStart } },
      select: { ...insightSelect },
    }),
  ]);
  const nowDate = new Date(now);
  const insights = onHand.map((b) => ({ b, i: toInsight(b) }));
  const flagged = insights
    .map(({ b, i }) => ({ b, warnings: bikeWarnings(i, nowDate) }))
    .filter((x) => x.warnings.length)
    .sort((a, z) => z.warnings.filter((w) => w.level === 'alert').length - a.warnings.filter((w) => w.level === 'alert').length);
  const costed = insights.map(({ i }) => bikeMoney(i)).filter((m) => m.margin != null);
  const potential = Math.round(costed.reduce((s, m) => s + (m.margin ?? 0), 0) / 100);
  const aged = insights.filter(({ i }) => i.status !== 'reserved' && (stockDays(i, nowDate) ?? 0) >= AGED_DAYS).length;
  const monthProfit = soldBikes.map((b) => bikeMoney(toInsight(b))).filter((m) => m.margin != null);
  const profitMonth = Math.round(monthProfit.reduce((s, m) => s + (m.margin ?? 0), 0) / 100);
  const count = (s: string) => byStatus.find((r) => r.status === s)?._count ?? 0;
  const value = Math.round((stockValue._sum.price ?? 0) / 100);
  const today = new Date(now).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const days = (d: Date) => Math.max(0, Math.floor((now - d.getTime()) / 86400000));

  const stock: [string, string | number, string][] = [
    ['For sale', count('available'), '/admin/stock?view=sale'],
    ['Reserved', count('reserved'), '/admin/stock?view=reserved'],
    ['In preparation', count('in_preparation'), '/admin/stock?view=prep'],
    ['Stock value', gbp(value), '/admin/stock'],
    ['Stock margin before VAT', costed.length ? gbp(potential) : '–', '/admin/stock?sort=margin'],
    [`${AGED_DAYS}+ days in stock`, aged, '/admin/stock?view=aged&sort=oldest'],
  ];
  const sales: [string, number | string, string, boolean][] = [
    ['New enquiries', newLeads, '/admin/leads?view=new', newLeads > 0],
    ['Follow-ups due', due, '/admin/leads?view=due', due > 0],
    ['Paid reservations', reserved, '/admin/sales', false],
    ['Sold this month', soldMonth, '/admin/stock?view=sold', false],
    ['Sold margin before VAT', monthProfit.length ? gbp(profitMonth) : '–', '/admin/stock?view=sold', false],
    ['Needs attention', flagged.length, '/admin/stock?view=attention', flagged.length > 0],
  ];

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Dashboard</h1>
          <p className="adm-muted">{today}</p>
        </div>
        <div className="adm-head-acts">
          <Link href="/admin/leads" className="adm-btn adm-btn-line">
            Enquiries
          </Link>
          <Link href="/admin/stock/new" className="adm-btn adm-btn-red">
            Add bike
          </Link>
        </div>
      </header>

      <div className="adm-statrow">
        <section className="adm-panel">
          <h2 className="adm-panel-h">Stock</h2>
          <div className="adm-stats">
            {stock.map(([label, v, href]) => (
              <Link key={label} href={href}>
                <small>{label}</small>
                <b>{v}</b>
              </Link>
            ))}
          </div>
        </section>
        <section className="adm-panel">
          <h2 className="adm-panel-h">Sales &amp; enquiries</h2>
          <div className="adm-stats">
            {sales.map(([label, v, href, alert]) => (
              <Link key={label} href={href} className={alert ? 'alert' : undefined}>
                <small>{label}</small>
                <b>{v}</b>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {flagged.length > 0 && (
        <section className="adm-panel dms-attn">
          <div className="adm-panel-h">
            <h2>Needs attention</h2>
            <Link href="/admin/stock?view=attention" className="adm-link">
              See all {flagged.length}
            </Link>
          </div>
          <ul>
            {flagged.slice(0, 6).map(({ b, warnings }) => (
              <li key={b.id}>
                <Link href={`/admin/stock/${b.id}`}>
                  <b>
                    {b.year} {b.make} {b.model}
                  </b>
                  <span className="dms-warns">
                    {warnings.slice(0, 3).map((w) => (
                      <span key={w.key} className={`dms-warn ${w.level}`}>
                        {w.text}
                      </span>
                    ))}
                    {warnings.length > 3 && <span className="dms-warn more">+{warnings.length - 3}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="adm-dashgrid">
        <section className="adm-panel">
          <div className="adm-panel-h">
            <h2>Latest enquiries</h2>
            <Link href="/admin/leads" className="adm-link">
              All enquiries
            </Link>
          </div>
          <LeadsTable where={{ stage: { notIn: ['won', 'lost'] } }} now={now} limit={8} bare emptyText="No open enquiries. Website form submissions appear here." />
        </section>

        <section className="adm-panel">
          <div className="adm-panel-h">
            <h2>Recently added stock</h2>
            <Link href="/admin/stock" className="adm-link">
              All stock
            </Link>
          </div>
          <ul className="adm-recent">
            {latest.map((b) => (
              <li key={b.id}>
                <Link href={`/admin/stock/${b.id}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {b.photos[0] ? <img src={b.photos[0].url} alt="" /> : <span className="adm-noimg" />}
                  <span className="adm-recent-main">
                    <b>
                      {b.year} {b.make} {b.model}
                    </b>
                    <small>
                      {b.registration ?? 'No reg'} · {statusLabel[b.status]} · {days(b.createdAt)}d in stock
                    </small>
                  </span>
                  <span className="adm-recent-price">{gbp(b.price / 100)}</span>
                </Link>
              </li>
            ))}
            {!latest.length && <li className="adm-muted">No bikes in stock yet.</li>}
          </ul>
        </section>
      </div>
      <section className="adm-card adm-sec dms-dashboard-activity"><div className="adm-sec-head"><h2>Recent stock activity</h2><Link className="adm-link" href="/admin/stock-book">Open stock book →</Link></div><RecordActivity /></section>
    </>
  );
}
