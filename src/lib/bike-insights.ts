import { stockDays } from './stock-records';
/**
 * What the DMS shows about each bike at a glance: the warnings ("needs attention"), its progress from
 * bought to sold, and the money (cost, margin). Pure, so the stock list, bike record and dashboard agree.
 */

export type InsightInput = {
  status: string;
  visible: boolean;
  registration: string | null;
  mainPhotos: number;
  description: string | null;
  price: number; // pence
  purchasePrice: number | null; // pence, null when no purchase is recorded
  costs: number; // pence, prep costs total
  soldPrice: number | null; // pence
  motExpiry: Date | null;
  lastCheck: { clear: boolean; live: boolean } | null;
  hpiClearAt: Date | null;
  createdAt: Date;
  purchasedAt?: Date | null;
  soldAt?: Date | null;
};

export type Warning = { key: string; level: 'alert' | 'warn'; text: string };
export type Step = { key: string; label: string; done: boolean };

export const MIN_PHOTOS = 6;
export const AGED_DAYS = 60;
const DAY = 86_400_000;

const forSale = new Set(['in_preparation', 'available', 'reserved', 'draft']);

export const daysBetween = (from: Date, now: Date) => Math.max(0, Math.floor((now.getTime() - from.getTime()) / DAY));

/** Total cost (purchase + prep) and margin at the asking price, or at the sold price once sold. */
export function bikeMoney(b: Pick<InsightInput, 'price' | 'purchasePrice' | 'costs' | 'soldPrice' | 'status'>) {
  const totalCost = b.purchasePrice == null ? null : b.purchasePrice + b.costs;
  const sellPrice = b.status === 'sold' && b.soldPrice != null ? b.soldPrice : b.price;
  const margin = totalCost == null || (b.status === 'sold' && b.soldPrice == null) ? null : sellPrice - totalCost;
  return { totalCost, sellPrice, margin, marginPct: margin == null || totalCost == null || !sellPrice ? null : Math.round(((sellPrice - totalCost) / sellPrice) * 100) };
}

export function bikeWarnings(b: InsightInput, now: Date): Warning[] {
  if (!forSale.has(b.status)) return [];
  const out: Warning[] = [];
  const money = bikeMoney(b);

  if (b.mainPhotos === 0) out.push({ key: 'photos', level: 'alert', text: 'No photos' });
  else if (b.mainPhotos < MIN_PHOTOS) out.push({ key: 'photos', level: 'warn', text: `Only ${b.mainPhotos} photo${b.mainPhotos === 1 ? '' : 's'}` });

  if (b.motExpiry) {
    const days = Math.floor((b.motExpiry.getTime() - now.getTime()) / DAY);
    if (days < 0) out.push({ key: 'mot', level: 'alert', text: 'MOT expired' });
    else if (days <= 30) out.push({ key: 'mot', level: 'warn', text: `MOT due in ${days} day${days === 1 ? '' : 's'}` });
  }

  if (b.lastCheck && !b.lastCheck.clear && b.lastCheck.live) out.push({ key: 'check', level: 'alert', text: 'History check: problems found' });
  else if (!b.hpiClearAt && !(b.lastCheck?.live && b.lastCheck.clear)) out.push({ key: 'check', level: 'warn', text: 'No history check' });

  if (money.margin != null && money.margin < 0) out.push({ key: 'margin', level: 'alert', text: 'Priced below cost' });
  if (b.purchasePrice == null) out.push({ key: 'purchase', level: 'warn', text: 'Purchase price not recorded' });
  if (!b.registration) out.push({ key: 'reg', level: 'warn', text: 'No registration' });
  if (!b.description?.trim()) out.push({ key: 'description', level: 'warn', text: 'No description' });
  if ((b.status === 'available' || b.status === 'reserved') && !b.visible) out.push({ key: 'hidden', level: 'warn', text: 'Hidden from the website' });
  if (b.status !== 'reserved' && (stockDays(b, now) ?? 0) >= AGED_DAYS) out.push({ key: 'aged', level: 'warn', text: `In stock ${(stockDays(b, now) ?? 0)} days` });

  // alerts first, keep the order above within each level
  return [...out.filter((w) => w.level === 'alert'), ...out.filter((w) => w.level === 'warn')];
}

/** Progress from bought to sold, as shown on the bike record. */
export function bikeSteps(b: InsightInput): Step[] {
  const onSale = ['available', 'reserved', 'sold'].includes(b.status);
  return [
    { key: 'bought', label: 'Bought', done: b.purchasePrice != null },
    { key: 'photos', label: 'Photos', done: b.mainPhotos >= MIN_PHOTOS },
    { key: 'check', label: 'History check', done: b.lastCheck?.live ? b.lastCheck.clear : !!b.hpiClearAt },
    { key: 'onsale', label: 'On sale', done: onSale },
    { key: 'reserved', label: 'Reserved', done: b.status === 'reserved' },
    { key: 'sold', label: 'Sold', done: b.status === 'sold' },
  ];
}
