import assert from 'node:assert/strict';
import test from 'node:test';
import type { Bike } from '@/types';
import { bikeCardData } from './bikes';
import { ALL_WITH_VIEW_HISTORY, COOKIE_CHOICE_KEY } from './cookie-preferences';
import { clearRecentBikes, RECENT_BIKES_KEY, recentHistorySnapshot, recentlyViewedBikes, recentSlugs, rememberBike } from './recently-viewed';

const bike: Bike = {
  slug: 'honda-500', make: 'Honda', model: 'CB500', year: 2021, price: 4200,
  mileage: 2000, engineCc: 471, style: 'naked', image: '/honda.webp', status: 'available',
};

test('invalid browser data is ignored and valid slugs are unique, ordered and capped', () => {
  for (const value of [null, '{', 'true', '{}']) assert.deepEqual(recentSlugs(value), []);
  const raw = JSON.stringify([3, null, 'not/a-slug', 'a', 'a', 'b', [], 'c', 'd', 'e', 'f', 'g']);
  assert.deepEqual(recentSlugs(raw), ['a', 'b', 'c', 'd', 'e', 'f']);
});

test('results follow browsing order and show current stock data, excluding missing, sold and current bikes', () => {
  const reserved: Bike = { ...bike, slug: 'yamaha-mt', price: 5150, status: 'reserved' };
  const current = { ...bike, slug: 'current' };
  const sold: Bike = { ...bike, slug: 'sold', status: 'sold' };
  const raw = JSON.stringify(['current', reserved.slug, 'unpublished', 'sold', bike.slug]);
  assert.deepEqual(recentlyViewedBikes(raw, [sold, bike, reserved, current], current.slug), [reserved, bike]);
  assert.equal(recentlyViewedBikes(raw, [{ ...reserved, price: 4900 }])[0].price, 4900);
  const card = bikeCardData({ ...bike, registration: 'ABC123', seoDescription: 'Full page copy' });
  assert.equal(Object.hasOwn(card, 'registration'), false);
  assert.equal(Object.hasOwn(card, 'seoDescription'), false);
  assert.equal(card.price, bike.price);
});

test('storage records slugs only after the current banner is accepted, moves repeat visits first, and clears on request', (t) => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
  for (const [key, value] of Object.entries({ window: new EventTarget(), localStorage: storage })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
  for (const choice of [null, 'essential', 'all']) {
    if (choice) values.set(COOKIE_CHOICE_KEY, choice);
    rememberBike('honda-500');
    assert.equal(values.has(RECENT_BIKES_KEY), false);
  }
  values.set(COOKIE_CHOICE_KEY, ALL_WITH_VIEW_HISTORY);
  for (const slug of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'b']) rememberBike(slug);
  assert.deepEqual(JSON.parse(recentHistorySnapshot()!), ['b', 'g', 'f', 'e', 'd', 'c']);
  clearRecentBikes();
  assert.equal(values.has(RECENT_BIKES_KEY), false);
  t.mock.method(storage, 'setItem', () => { throw new Error('QuotaExceededError'); });
  assert.doesNotThrow(() => rememberBike('a'));
  assert.equal(recentHistorySnapshot(), null);
  t.mock.method(storage, 'getItem', () => { throw new Error('SecurityError'); });
  t.mock.method(storage, 'removeItem', () => { throw new Error('SecurityError'); });
  assert.equal(recentHistorySnapshot(), null);
  assert.doesNotThrow(() => rememberBike('a'));
  assert.doesNotThrow(() => clearRecentBikes());
});
