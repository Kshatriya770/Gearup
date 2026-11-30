export const COOKIE_CHOICE_KEY = 'gu-cookie-consent';
export type CookieChoice = 'all' | 'essential';

// Earlier versions of the banner only described optional analytics.
export const ALL_WITH_VIEW_HISTORY = 'all-v2';

export function readCookieChoice(): CookieChoice | null {
  try {
    const value = localStorage.getItem(COOKIE_CHOICE_KEY);
    if (value === ALL_WITH_VIEW_HISTORY) return 'all';
    return value === 'essential' ? 'essential' : null;
  } catch {
    return null;
  }
}
