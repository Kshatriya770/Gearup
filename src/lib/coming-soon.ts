/**
 * "Coming soon" mode (Rahim, 4 Dec): the public site is hidden until the website and DMS are finished.
 * On by default in production (set COMING_SOON=off to open the site); elsewhere only with COMING_SOON=on. The DMS (/admin), the APIs (auth, Stripe webhook) and the
 * password/email links keep working. Anyone opening the private link `/?preview=<SITE_PREVIEW_KEY>`
 * gets a cookie and sees the full site.
 */
export const comingSoonOn =
  process.env.COMING_SOON === 'on' || (process.env.VERCEL_ENV === 'production' && process.env.COMING_SOON !== 'off');
export const previewCookie = 'gearup_preview';

const alwaysOpen = ['/admin', '/api', '/coming-soon', '/reset-password', '/verify-email', '/_next'];

export function isAlwaysOpen(pathname: string) {
  return alwaysOpen.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
