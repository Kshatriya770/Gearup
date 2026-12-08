'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
export const bikeTabs = [
  ['overview', 'Overview'], ['details', 'Bike details'], ['media', 'Photos & documents'],
  ['advert', 'Price & advert'], ['checks', 'History check'], ['money', 'Purchase & sale'],
  ['related', 'Enquiries & reservations'], ['activity', 'Activity'],
] as const;
export type BikeTab = (typeof bikeTabs)[number][0];
const isTab = (value: string): value is BikeTab => bikeTabs.some(([tab]) => tab === value);

/** Panels stay mounted so changing sections does not discard an unsaved form. */
export function BikeTabs({ initial, counts, children }: { initial: BikeTab; counts: Partial<Record<BikeTab, number>>; children: ReactNode }) {
  const [tab, setTab] = useState<BikeTab>(initial);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fromHash = () => { const value = window.location.hash.slice(1); if (isTab(value)) setTab(value); };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
      const value = link?.getAttribute('href')?.slice(1) ?? '';
      if (!isTab(value)) return;
      event.preventDefault(); setTab(value); history.replaceState(null, '', '#' + value);
      box.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    fromHash(); window.addEventListener('hashchange', fromHash); document.addEventListener('click', onClick);
    return () => { window.removeEventListener('hashchange', fromHash); document.removeEventListener('click', onClick); };
  }, []);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const revealError = (target: Element | null) => {
      const value = target?.closest('[data-tab]')?.getAttribute('data-tab');
      if (value && isTab(value)) {
        setTab(value); history.replaceState(null, '', '#' + value);
        requestAnimationFrame(() => {
          const input = target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement ? target : target?.querySelector<HTMLElement>('input, select, textarea');
          input?.focus();
        });
      }
    };
    const onInvalid = (event: Event) => {
      const target = event.target as Element;
      if (target.closest('[data-tab]')?.getAttribute('data-tab') !== element.dataset.active) { event.preventDefault(); revealError(target); }
    };
    const observer = new MutationObserver(() => {
      const errors = [...element.querySelectorAll('.has-err')];
      if (errors.length && !errors.some(error => error.closest('[data-tab]')?.getAttribute('data-tab') === element.dataset.active)) revealError(errors[0]);
    });
    element.addEventListener('invalid', onInvalid, true);
    observer.observe(element, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    return () => { element.removeEventListener('invalid', onInvalid, true); observer.disconnect(); };
  }, []);
  return <div ref={box} className="dms-tabbed dms-workspace" data-active={tab}>
    <nav className="dms-tabs dms-record-nav" aria-label="Bike record sections">
      <span className="dms-nav-caption">Bike record</span>
      {bikeTabs.map(([value, label]) => <button key={value} type="button" aria-current={tab === value ? 'page' : undefined}
        aria-controls="bike-record-panels" className={tab === value ? 'on' : undefined}
        onClick={() => { setTab(value); history.replaceState(null, '', '#' + value); }}>
        <span>{label}</span>{counts[value] ? <i>{counts[value]}</i> : null}
      </button>)}
    </nav><div id="bike-record-panels" className="dms-panels">{children}</div>
  </div>;
}
