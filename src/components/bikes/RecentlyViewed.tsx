'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { COOKIE_CHOICE_KEY } from '@/lib/cookie-preferences';
import { clearRecentBikes, RECENT_BIKES_EVENT, RECENT_BIKES_KEY, recentHistorySnapshot, recentlyViewedBikes, rememberBike } from '@/lib/recently-viewed';
import type { Bike } from '@/types';
import { BikeCard } from './BikeCard';

function subscribe(update: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === RECENT_BIKES_KEY || event.key === COOKIE_CHOICE_KEY) update();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener('gu:consent', update);
  window.addEventListener(RECENT_BIKES_EVENT, update);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('gu:consent', update);
    window.removeEventListener(RECENT_BIKES_EVENT, update);
  };
}

export function RecentlyViewed({ publicStock, currentSlug }: { publicStock: Bike[]; currentSlug?: string }) {
  const raw = useSyncExternalStore(subscribe, recentHistorySnapshot, () => null);
  useEffect(() => {
    if (!currentSlug) return;
    const recordView = () => rememberBike(currentSlug);
    recordView();
    window.addEventListener('gu:consent', recordView);
    return () => window.removeEventListener('gu:consent', recordView);
  }, [currentSlug]);

  const bikes = recentlyViewedBikes(raw, publicStock, currentSlug);
  if (!bikes.length) return null;
  return (
    <section className="sec" aria-labelledby="recent-bikes-heading">
      <div className="wrap">
        <div className="sh">
          <h2 className="disp" id="recent-bikes-heading">Recently viewed <em>motorcycles</em></h2>
          <button type="button" className="btn btn-line" onClick={clearRecentBikes}>Clear history</button>
        </div>
        <div className="stock">
          {bikes.map((bike) => <BikeCard key={bike.slug} bike={bike} />)}
        </div>
      </div>
    </section>
  );
}
