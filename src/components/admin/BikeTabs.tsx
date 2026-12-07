'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export const bikeTabs = [
  ['details', 'Details'],
  ['media', 'Photos & video'],
  ['advert', 'Price & advert'],
  ['checks', 'History check'],
  ['money', 'Purchase & sale'],
] as const;
export type BikeTab = (typeof bikeTabs)[number][0];

const isTab = (v: string): v is BikeTab => bikeTabs.some(([t]) => t === v);

/**
 * Tabs for the bike record. Every panel stays on the page (so the one bike form still saves all its fields);
 * CSS shows only the panels whose data-tab matches. The tab is kept in the URL hash, so links like #media work.
 */
export function BikeTabs({ initial, counts, children }: { initial: BikeTab; counts: Partial<Record<BikeTab, number>>; children: ReactNode }) {
  const [tab, setTab] = useState<BikeTab>(initial);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (isTab(h)) setTab(h);
    };
    // links such as the "Needs attention" chips (href="#money") open their tab
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const h = a?.getAttribute('href')?.slice(1) ?? '';
      if (!isTab(h)) return;
      e.preventDefault();
      setTab(h);
      history.replaceState(null, '', `#${h}`);
      box.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', fromHash);
      document.removeEventListener('click', onClick);
    };
  }, []);

  // A field that fails validation on another tab: show that tab, so the error isn't hidden.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const showTabOf = (target: Element | null) => {
      const t = target?.closest('[data-tab]')?.getAttribute('data-tab');
      if (t && isTab(t)) setTab(t);
    };
    const onInvalid = (e: Event) => showTabOf(e.target as Element);
    const obs = new MutationObserver(() => {
      const errs = [...el.querySelectorAll('.has-err')];
      if (errs.length && !errs.some((e) => e.closest('[data-tab]')?.getAttribute('data-tab') === el.dataset.active)) showTabOf(errs[0]);
    });
    el.addEventListener('invalid', onInvalid, true);
    obs.observe(el, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    return () => {
      el.removeEventListener('invalid', onInvalid, true);
      obs.disconnect();
    };
  }, []);

  function pick(t: BikeTab) {
    setTab(t);
    history.replaceState(null, '', `#${t}`);
  }

  return (
    <div ref={box} className="dms-tabbed" data-active={tab}>
      <nav className="dms-tabs" role="tablist" aria-label="Bike record">
        {bikeTabs.map(([t, label]) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : undefined} onClick={() => pick(t)}>
            {label}
            {counts[t] ? <i>{counts[t]}</i> : null}
          </button>
        ))}
      </nav>
      <div className="dms-panels">{children}</div>
    </div>
  );
}
