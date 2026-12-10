'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Pages are wrapped in `display: contents` elements, which have no box, so the
 * App Router thinks the new page is already on screen and keeps the old scroll
 * position. Start every newly opened page at the top instead.
 * - Back/forward keeps the browser's restored position.
 * - #section links still jump to their section.
 * - Query-only changes (stock filters) keep their position, unless the link was
 *   clicked in the header, footer or mobile bar (e.g. footer "Used Bikes").
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const first = useRef(true);
  const fromHistory = useRef(false);
  const chromeClick = useRef(false);
  const lastPath = useRef(pathname);

  useEffect(() => {
    const onPop = () => { fromHistory.current = true; };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      chromeClick.current = !!a && !!a.closest('header, footer, .mbar, nav');
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick, true);
    return () => { window.removeEventListener('popstate', onPop); document.removeEventListener('click', onClick, true); };
  }, []);

  useEffect(() => {
    const pathChanged = lastPath.current !== pathname;
    lastPath.current = pathname;
    const viaChrome = chromeClick.current;
    chromeClick.current = false;
    if (first.current) { first.current = false; return; }
    if (fromHistory.current) { fromHistory.current = false; return; }
    if (window.location.hash) return;
    if (pathChanged || viaChrome) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);

  return null;
}
