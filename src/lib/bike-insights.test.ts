import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bikeMoney, bikeSteps, bikeWarnings, type InsightInput } from './bike-insights';

const now = new Date('2026-12-07T12:00:00Z');
const ready: InsightInput = {
  status: 'available',
  visible: true,
  registration: 'VU70JJX',
  mainPhotos: 12,
  description: 'Lovely bike',
  price: 99500,
  purchasePrice: 60000,
  costs: 5000,
  soldPrice: null,
  motExpiry: new Date('2027-06-01'),
  lastCheck: { clear: true, live: true },
  hpiClearAt: null,
  createdAt: new Date('2026-11-23'),
};

test('a fully prepared bike has no warnings', () => {
  assert.deepEqual(bikeWarnings(ready, now), []);
});

test('missing photos, MOT, check and purchase are flagged, alerts first', () => {
  const w = bikeWarnings({ ...ready, mainPhotos: 0, motExpiry: new Date('2026-12-01'), lastCheck: null, purchasePrice: null, description: '' }, now);
  assert.deepEqual(w.map((x) => x.key), ['photos', 'mot', 'check', 'purchase', 'description']);
  assert.equal(w[0].level, 'alert');
  assert.equal(w[1].level, 'alert');
  assert.equal(w[2].text, 'No history check');
});

test('a few photos and an MOT due soon are warnings, not alerts', () => {
  const w = bikeWarnings({ ...ready, mainPhotos: 3, motExpiry: new Date('2026-12-20T12:00:00Z') }, now);
  assert.deepEqual(w.map((x) => [x.key, x.level, x.text]), [
    ['photos', 'warn', 'Only 3 photos'],
    ['mot', 'warn', 'MOT due in 13 days'],
  ]);
});

test('test-mode checks do not count as a history check, a live problem is an alert', () => {
  assert.equal(bikeWarnings({ ...ready, lastCheck: { clear: true, live: false } }, now)[0].text, 'No history check');
  assert.equal(bikeWarnings({ ...ready, lastCheck: { clear: false, live: true } }, now)[0].level, 'alert');
  assert.deepEqual(bikeWarnings({ ...ready, lastCheck: null, hpiClearAt: new Date('2026-11-20') }, now), []);
});

test('priced below cost, hidden and aged stock', () => {
  const w = bikeWarnings({ ...ready, price: 60000, visible: false, createdAt: new Date('2026-09-01') }, now);
  assert.deepEqual(w.map((x) => x.key), ['margin', 'hidden', 'aged']);
});

test('sold and archived bikes have no warnings', () => {
  assert.deepEqual(bikeWarnings({ ...ready, status: 'sold', mainPhotos: 0 }, now), []);
  assert.deepEqual(bikeWarnings({ ...ready, status: 'archived', mainPhotos: 0 }, now), []);
});

test('money uses the sold price once sold', () => {
  assert.deepEqual(bikeMoney(ready), { totalCost: 65000, sellPrice: 99500, margin: 34500, marginPct: 35 });
  assert.equal(bikeMoney({ ...ready, status: 'sold', soldPrice: 90000 }).margin, 25000);
  assert.equal(bikeMoney({ ...ready, purchasePrice: null }).margin, null);
});

test('progress steps', () => {
  assert.deepEqual(bikeSteps(ready).map((s) => s.done), [true, true, true, true, false, false]);
  assert.deepEqual(bikeSteps({ ...ready, status: 'draft', purchasePrice: null, mainPhotos: 2, lastCheck: null }).map((s) => s.done), [false, false, false, false, false, false]);
});
