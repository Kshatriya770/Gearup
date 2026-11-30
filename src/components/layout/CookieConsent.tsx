'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ALL_WITH_VIEW_HISTORY, COOKIE_CHOICE_KEY, readCookieChoice, type CookieChoice } from '@/lib/cookie-preferences';
import { clearRecentBikes } from '@/lib/recently-viewed';

/**
 * Optional storage includes recently viewed bikes. Future analytics can use the same preference.
 * Footer "Cookie settings" reopens the banner via the 'gu:cookie-settings' event.
 */
declare global {
  interface Window {
    guConsent?: CookieChoice;
  }
}

export function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const syncChoice = () => {
      const saved = readCookieChoice();
      window.guConsent = saved ?? undefined;
      if (saved !== 'all') clearRecentBikes();
      setOpen(!saved);
    };
    // Shown after hydration so the static page HTML never includes the banner.
    const t = window.setTimeout(syncChoice, 400);
    const reopen = () => setOpen(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === COOKIE_CHOICE_KEY || event.key === null) syncChoice();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('gu:cookie-settings', reopen);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('gu:cookie-settings', reopen);
    };
  }, []);

  function choose(c: CookieChoice) {
    try {
      localStorage.setItem(COOKIE_CHOICE_KEY, c === 'all' ? ALL_WITH_VIEW_HISTORY : c);
    } catch {}
    if (c === 'essential') clearRecentBikes();
    window.guConsent = c;
    window.dispatchEvent(new CustomEvent('gu:consent', { detail: c }));
    setOpen(false);
  }

  if (!open) return null;
  return (
    <div className="cookiebar" role="dialog" aria-live="polite" aria-label="Cookie choice">
      <p>
        <b>Cookies.</b> We use essential cookies to make the site work. Accept all to remember recently viewed motorcycles on this device and allow future analytics cookies.{' '}
        <Link href="/legal/cookies">Cookie policy</Link>
      </p>
      <div className="cb-acts">
        <button type="button" className="btn btn-line" onClick={() => choose('essential')}>
          Essential only
        </button>
        <button type="button" className="btn btn-red" onClick={() => choose('all')}>
          Accept all
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={`linkbtn ${className ?? ''}`} onClick={() => window.dispatchEvent(new Event('gu:cookie-settings'))}>
      Cookie settings
    </button>
  );
}
