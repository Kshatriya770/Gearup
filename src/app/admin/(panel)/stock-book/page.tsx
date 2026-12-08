import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaff } from '@/server/auth';
import { getStockBook } from '@/server/services/stock-book';
import { money } from '@/lib/orders';
import { recordDate, stockBookTotals, stockStatuses } from '@/lib/stock-records';

export const metadata: Metadata = { title: 'Stock book' };
export default async function StockBookPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireStaff();
  const { rows, filters } = await getStockBook(await searchParams);
  const totals = stockBookTotals(rows);
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  return <>
    <header className="adm-head"><div><p className="dms-eyebrow">Vehicles / Purchase records</p><h1>Stock book</h1><p className="adm-muted">Purchases, recorded costs and sales in one place.</p></div>
      <div className="adm-head-acts"><Link className="adm-btn adm-btn-line" href="/admin/stock">Manage stock</Link><a className="adm-btn" href={'/api/admin/stock-book' + (query ? '?' + query : '')}>Export CSV</a></div>
    </header>
    <section className="dms-ledger-summary" aria-label="Filtered stock book totals">
      <div><small>Matching records</small><b>{rows.length}</b></div><div><small>Recorded purchases</small><b>{money(totals.purchase)}</b></div>
      <div><small>Additional costs</small><b>{money(totals.costs)}</b></div><div><small>Total cost · priced purchases</small><b>{money(totals.totalCost)}</b></div>
    </section>
    <p className="adm-muted dms-ledger-note">{totals.missingPurchase ? totals.missingPurchase + ' bikes have no purchase amount. Their total cost is unknown and excluded from the total cost figure.' : 'All matching bikes have a purchase amount recorded.'} These are recorded amounts; no VAT calculation is applied.</p>
    <form action="/admin/stock-book" className="adm-card dms-book-filters">
      <label className="adm-field"><span>Find a record</span><input type="search" name="q" defaultValue={filters.q} placeholder="Registration, make, model or seller" /></label>
      <label className="adm-field"><span>Status</span><select name="status" defaultValue={filters.status}><option value="">All except archived</option>{Object.entries(stockStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="adm-field"><span>Purchased from</span><input type="date" name="from" defaultValue={filters.from} /></label>
      <label className="adm-field"><span>Purchased to</span><input type="date" name="to" defaultValue={filters.to} min={filters.from || undefined} /></label>
      <div className="adm-inline"><button className="adm-btn">Apply</button><Link className="adm-link" href="/admin/stock-book">Reset</Link></div>
    </form>
    {rows.length ? <div className="adm-card adm-table-wrap dms-ledger" tabIndex={0} role="region" aria-label="Stock book records, scroll horizontally for sale columns">
      <table className="adm-table"><caption className="sr-only">Filtered purchase and cost records. Amounts in pounds sterling.</caption>
        <thead><tr><th>Bike</th><th>Status</th><th>Purchased</th><th>Seller</th><th className="adm-num">Purchase</th><th className="adm-num">Costs</th><th className="adm-num">Total cost</th><th className="adm-num">Asking</th><th className="adm-num">Sold for</th><th>Sold date</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>
          <td><Link className="adm-rowlink" href={'/admin/stock/' + row.id + '#money'}><b>{row.name}</b></Link><small className="adm-sub"><span className="dms-plate">{row.registration || 'No registration'}</span></small></td>
          <td><span className={'adm-pill s-' + row.status}>{stockStatuses[row.status]}</span></td><td>{recordDate(row.purchasedAt)}</td><td>{row.seller || 'Not recorded'}</td>
          <td className="adm-num">{row.purchase == null ? 'Not recorded' : money(row.purchase)}</td><td className="adm-num">{money(row.costs)}</td><td className="adm-num">{row.totalCost == null ? 'Unknown' : money(row.totalCost)}</td>
          <td className="adm-num">{money(row.price)}</td><td className="adm-num">{row.soldPrice == null ? '—' : money(row.soldPrice)}</td><td>{row.soldAt ? recordDate(row.soldAt) : '—'}</td>
        </tr>)}</tbody>
        <tfoot><tr><th scope="row" colSpan={4}>Filtered totals</th><td className="adm-num">{money(totals.purchase)}</td><td className="adm-num">{money(totals.costs)}</td><td className="adm-num">{money(totals.totalCost)}</td><td colSpan={3}>Recorded costs only</td></tr></tfoot>
      </table>
    </div> : <div className="adm-empty"><h2>No matching records</h2><p>Try another search or clear the purchase dates.</p><Link href="/admin/stock-book" className="adm-link">Reset filters</Link></div>}
  </>;
}
