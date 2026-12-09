'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Lightbox } from '@/components/bikes/Lightbox';
import type { Photo } from '@/types';

/**
 * Thumbnails that open a full-screen viewer. The bike's detailed (damage) photos sit in one row of four
 * with arrows and the red scroll bar, so a bike with lots of close-ups does not fill the page with tiles
 * (Rahim, 9 Dec). Receipt scans in the History tab stay as a grid.
 */
export function PhotoGrid({ photos, kind = 'photo' }: { photos: Photo[]; kind?: 'photo' | 'receipt' }) {
  const [open, setOpen] = useState<number | null>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const track = useRef<HTMLDivElement>(null);
  const strip = kind === 'photo';

  const updateEdges = useCallback(() => {
    const t = track.current;
    if (!t) return;
    setEdges({ start: t.scrollLeft < 4, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    if (!strip) return;
    updateEdges();
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [strip, updateEdges]);

  const scrollBy = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth, behavior: 'smooth' });

  const items = photos.map((p, i) => (
    <button key={`${p.src}-${i}`} type="button" className="pg-item" onClick={() => setOpen(i)} aria-label={`Open ${p.label}`}>
      <span className="pg-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.src} alt="" loading="lazy" />
        <span className="pg-zoom">
          <Icon name="search" />
        </span>
      </span>
      <span className="pg-cap">{p.label}</span>
    </button>
  ));

  return (
    <>
      {strip ? (
        <div className="tstrip pg-strip">
          <button type="button" className="ts-nav l" aria-label="Scroll detailed pictures left" disabled={edges.start} onClick={() => scrollBy(-1)}>
            <Icon name="left" />
          </button>
          <div className="ts-track pg-track" tabIndex={0} aria-label="Detailed pictures" ref={track} onScroll={updateEdges}>
            {items}
          </div>
          <button type="button" className="ts-nav r" aria-label="Scroll detailed pictures right" disabled={edges.end} onClick={() => scrollBy(1)}>
            <Icon name="right" />
          </button>
        </div>
      ) : (
        <div className="pgrid receipts">{items}</div>
      )}
      <Lightbox items={photos} index={open} onChange={setOpen} />
    </>
  );
}
