import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stockDays, stockBookFilters, stockBookCsv, stockBookTotals, type StockBookRow } from './stock-records';
import { costSchema, acquisitionSchema, soldSchema } from '../server/validation/bike';
import { bikeMoney, bikeSteps } from './bike-insights';
import { viewingPreferences } from './viewing-requests';

const now = new Date('2026-12-08T12:00:00Z');
test('stock age uses purchase date and stops at sale, including archived sold bikes', () => {
  const bike = { status: 'sold', createdAt: new Date('2026-11-10'), purchasedAt: new Date('2026-11-01'), soldAt: new Date('2026-11-11') };
  assert.equal(stockDays(bike, now), 10);
  assert.equal(stockDays({ ...bike, status: 'archived' }, now), 10);
  assert.equal(stockDays({ ...bike, soldAt: null }, now), null);
  assert.equal(stockDays({ status: 'draft', createdAt: new Date('2026-12-06') }, now), 2);
  assert.equal(stockDays({ status: 'draft', createdAt: new Date('2026-12-10') }, now), 0);
});
const row: StockBookRow = {
  id: 'stock-1', registration: 'AB12 CDE', name: 'Honda CB125F', status: 'available',
  purchasedAt: new Date('2026-12-01'), seller: 'Seller', purchase: 100025, costs: 6025,
  totalCost: 106050, price: 150000, soldPrice: null, soldAt: null,
};
test('ledger totals keep pence and distinguish unknown purchase from a zero purchase', () => {
  const totals = stockBookTotals([row, { ...row, purchase: null, totalCost: null }, { ...row, purchase: 0, costs: 1, totalCost: 1 }]);
  assert.deepEqual(totals, { purchase: 100025, costs: 12051, totalCost: 106051, missingPurchase: 1 });
});
test('CSV preserves amounts, missing values, quotes and protects formula-like seller names', () => {
  const csv = stockBookCsv([{ ...row, seller: '=HYPERLINK("bad")' }, { ...row, seller: '\t+formula', purchase: null, totalCost: null }]);
  assert.ok(csv.includes('"1000.25","60.25","1060.50"'));
  assert.ok(csv.includes('"\'=HYPERLINK(""bad"")"'));
  assert.ok(csv.includes('"\'\t+formula"'));
  assert.ok(csv.includes('"","60.25","","1500.00"'));
});
test('stock-book filters reject impossible dates, reversed ranges, repeated query values and unknown statuses', () => {
  assert.deepEqual(stockBookFilters({ q: ['bad'], status: 'constructor', from: '2026-02-31' }), { q: '', status: '', from: '', to: '' });
  assert.deepEqual(stockBookFilters({ q: '  Honda ', status: 'sold', from: '2026-12-08', to: '2026-12-01' }), { q: 'Honda', status: 'sold', from: '2026-12-08', to: '' });
});
test('basic cost input rejects negative, fractional-penny and malformed amounts', () => {
  for (const amountPounds of ['-10', 'abc12', '', '1.005', '1e4', 'Infinity']) {
    assert.equal(costSchema.safeParse({ category: 'parts', amountPounds }).success, false, amountPounds);
  }
  assert.equal(costSchema.parse({ category: 'parts', amountPounds: '12.35', incurredAt: '2026-12-01' }).amountPounds, 12.35);
});
test('purchases and sales accept pence without permitting malformed prices', () => {
  assert.equal(acquisitionSchema.parse({ source: 'trade', purchasePricePounds: '1200.25', vatType: 'margin' }).purchasePricePounds, 1200.25);
  assert.equal(soldSchema.parse({ soldPricePounds: '1500.75' }).soldPricePounds, 1500.75);
  assert.equal(soldSchema.safeParse({ soldPricePounds: '-1500' }).success, false);
});
test('a sold bike without a recorded sale price has no calculated margin', () => {
  const result = bikeMoney({ status: 'sold', price: 150000, soldPrice: null, purchasePrice: 100000, costs: 20000 });
  assert.equal(result.margin, null);
  assert.equal(result.marginPct, null);
});
test('history problems override an older clear date, and sold does not invent a reservation', () => {
  const steps = bikeSteps({ status: 'sold', visible: false, registration: 'AB12CDE', mainPhotos: 6, description: 'Bike', price: 150000, purchasePrice: 100000, costs: 0, soldPrice: 140000, motExpiry: null, hpiClearAt: new Date('2026-11-01'), lastCheck: { live: true, clear: false }, createdAt: new Date('2026-11-01') });
  assert.equal(steps.find(step => step.key === 'check')?.done, false);
  assert.equal(steps.find(step => step.key === 'reserved')?.done, false);
});
test('viewing preferences retain the original request and exclude contact details', () => {
  assert.deepEqual(viewingPreferences({ preferredDate: 'Saturday', viewingTime: 'Morning', email: 'private@example.com', count: 4 }), [{ label: 'preferred Date', value: 'Saturday' }, { label: 'viewing Time', value: 'Morning' }]);
  assert.deepEqual(viewingPreferences(null), []);
});
