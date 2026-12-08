/** Basic stock records: dates, recorded amounts and spreadsheet-safe export. */
export const stockStatuses = {
  draft: 'Draft', in_preparation: 'In preparation', available: 'For sale',
  reserved: 'Reserved', sold: 'Sold', archived: 'Archived',
} as const;
export type StockStatus = keyof typeof stockStatuses;
export type StockAgeInput = { status: string; createdAt: Date; purchasedAt?: Date | null; soldAt?: Date | null };
export function stockDays(bike: StockAgeInput, now: Date): number | null {
  if (bike.status === 'sold' && !bike.soldAt) return null;
  const start = bike.purchasedAt ?? bike.createdAt;
  const end = bike.soldAt && ['sold', 'archived'].includes(bike.status) ? bike.soldAt : now;
  return Math.max(0, Math.floor((Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()) - Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())) / 86400000));
}
export const recordDate = (date: Date | null | undefined) =>
  date ? date.toLocaleDateString('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'short', year: 'numeric' }) : 'Not recorded';
export type StockBookFilters = { q: string; status: string; from: string; to: string };
function validDate(value: unknown): string {
  if (typeof value !== 'string' || !value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : '';
}
export function stockBookFilters(input: Record<string, unknown>): StockBookFilters {
  const from = validDate(input.from);
  const to = validDate(input.to);
  return { q: typeof input.q === 'string' ? input.q.trim().slice(0, 120) : '', status: typeof input.status === 'string' && Object.hasOwn(stockStatuses, input.status) ? input.status : '', from, to: from && to && to < from ? '' : to };
}
export type StockBookRow = {
  id: string; registration: string | null; name: string; status: StockStatus;
  purchasedAt: Date | null; seller: string | null; purchase: number | null;
  costs: number; totalCost: number | null; price: number; soldPrice: number | null; soldAt: Date | null;
};
export function stockBookTotals(rows: StockBookRow[]) {
  return rows.reduce((totals, row) => ({
    purchase: totals.purchase + (row.purchase ?? 0), costs: totals.costs + row.costs,
    totalCost: totals.totalCost + (row.totalCost ?? 0), missingPurchase: totals.missingPurchase + Number(row.purchase == null),
  }), { purchase: 0, costs: 0, totalCost: 0, missingPurchase: 0 });
}
function csvCell(value: string | number | null): string {
  const text = value == null ? '' : String(value);
  const safe = /^[\s\u0000-\u001f]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replace(/"/g, '""') + '"';
}
export function stockBookCsv(rows: StockBookRow[]): string {
  const pounds = (pence: number | null) => pence == null ? '' : (pence / 100).toFixed(2);
  const date = (d: Date | null) => d?.toISOString().slice(0, 10) ?? '';
  const headers = ['Stock ID', 'Registration', 'Bike', 'Status', 'Purchase date', 'Seller', 'Purchase GBP', 'Additional costs GBP', 'Total recorded cost GBP', 'Asking price GBP', 'Sold price GBP', 'Sold date'];
  return '\uFEFF' + [headers, ...rows.map(row => [
    row.id, row.registration, row.name, stockStatuses[row.status], date(row.purchasedAt), row.seller,
    pounds(row.purchase), pounds(row.costs), pounds(row.totalCost), pounds(row.price), pounds(row.soldPrice), date(row.soldAt),
  ])].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
