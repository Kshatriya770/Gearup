import type { Bike } from '@/types';
import { readCookieChoice } from './cookie-preferences';

export const RECENT_BIKES_KEY = 'gu-recent-bikes';
export const RECENT_BIKES_EVENT = 'gu:recent-bikes';
const LIMIT = 6;

export function recentSlugs(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const values: unknown = JSON.parse(raw);
    if (!Array.isArray(values)) return [];
    const slugs = new Set<string>();
    for (const value of values) {
      if (typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) slugs.add(value);
      if (slugs.size === LIMIT) break;
    }
    return [...slugs];
  } catch {
    return [];
  }
}

export function recentHistorySnapshot(): string | null {
  try {
    return readCookieChoice() === 'all' ? localStorage.getItem(RECENT_BIKES_KEY) : null;
  } catch {
    return null;
  }
}

export function rememberBike(slug: string) {
  if (readCookieChoice() !== 'all') return;
  try {
    const raw = localStorage.getItem(RECENT_BIKES_KEY);
    const next = JSON.stringify([slug, ...recentSlugs(raw).filter((item) => item !== slug)].slice(0, LIMIT));
    if (next === raw) return;
    localStorage.setItem(RECENT_BIKES_KEY, next);
    window.dispatchEvent(new Event(RECENT_BIKES_EVENT));
  } catch {
    // Storage may be blocked by browser settings.
  }
}

export function clearRecentBikes() {
  try {
    localStorage.removeItem(RECENT_BIKES_KEY);
    window.dispatchEvent(new Event(RECENT_BIKES_EVENT));
  } catch {
    // No accessible storage to clear.
  }
}

/** Only stock returned by getPublicBikes is eligible, including reserved stock. */
export function recentlyViewedBikes(raw: string | null, publicStock: Bike[], currentSlug?: string): Bike[] {
  const slugs = recentSlugs(raw).filter((slug) => slug !== currentSlug);
  return slugs.flatMap((slug) => publicStock.find((bike) => bike.slug === slug && bike.status !== 'sold') ?? []);
}
