'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { quickUpdateBike, type QuickUpdateResult } from '@/app/admin/(panel)/stock/actions';
import type { Warning } from '@/lib/bike-insights';
import { publishChannels } from '@/lib/publish-channels';

export type StockRowData = {
  id: string;
  slug: string;
  name: string;
  variant: string | null;
  registration: string | null;
  showroomLocation: string;
  image: string | null;
  pricePounds: number;
  status: string;
  visible: boolean;
  mileage: number;
  daysInStock: number | null;
  createdAt: number;
  channels: string[];
  totalCostPence: number | null;
  marginPence: number | null;
  marginPct: number | null;
  warnings: Warning[];
};

const statuses = [
  ['draft', 'Draft'],
  ['in_preparation', 'In preparation'],
  ['available', 'Available'],
  ['reserved', 'Reserved'],
  ['sold', 'Sold'],
  ['archived', 'Archived'],
] as const;

const short: Record<string, string> = { instagram: 'IG', facebook: 'FB', autotrader: 'AT', ebay: 'eBay' };
const pounds = (pence: number) => `${pence < 0 ? '-' : ''}£${Math.abs(Math.round(pence / 100)).toLocaleString('en-GB')}`;

/** One row of the stock book, with inline price / status / website editing. */
export function StockRow({ bike }: { bike: StockRowData }) {
  const [state, action, pending] = useActionState<QuickUpdateResult | null, FormData>(quickUpdateBike, null);
  const formId = `bike-${bike.id}`;
  const onSite = bike.visible && (bike.status === 'available' || bike.status === 'reserved');
  const shown = bike.warnings.slice(0, 2);
  const more = bike.warnings.length - shown.length;

  return (
    <tr>
      <td>
        <div className="adm-bike">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {bike.image ? <img src={bike.image} alt="" /> : <span className="adm-noimg" />}
          <div>
            <Link href={`/admin/stock/${bike.id}`} className="adm-bike-name">
              <b>{bike.name}</b>
            </Link>
            <small>
              {bike.registration ? <span className="dms-plate">{bike.registration}</span> : 'No reg'} · {bike.mileage.toLocaleString('en-GB')} miles
            </small>
          </div>
        </div>
      </td>
      <td>
        <div className="adm-money">
          £
          <input form={formId} name="price" type="number" min={0} step={1} defaultValue={bike.pricePounds} aria-label={`Price of ${bike.name} in pounds`} />
        </div>
      </td>
      <td className="adm-num">
        {bike.marginPence == null ? (
          <span className="adm-muted" title="Add the purchase price on the bike's Money tab to see the margin">
            –
          </span>
        ) : (
          <span className={`dms-margin${bike.marginPence < 0 ? ' neg' : ''}`} title={`Cost ${pounds(bike.totalCostPence ?? 0)}`}>
            {pounds(bike.marginPence)}
            {bike.marginPct != null && <small>{bike.marginPct}%</small>}
          </span>
        )}
      </td>
      <td className="adm-num">
        <span className={bike.daysInStock != null && bike.daysInStock >= 60 && bike.status !== 'sold' ? 'dms-aged' : undefined}>{bike.daysInStock ?? '—'}</span>
      </td>
      <td>
        <select form={formId} name="status" defaultValue={bike.status} className={`adm-status s-${bike.status}`} aria-label={`Status of ${bike.name}`}>
          {statuses.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </td>
      <td>
        <div className="dms-channels">
          <label className={onSite ? 'on' : undefined} title={onSite ? 'Live on your website' : 'Not on your website (needs status Available or Reserved, and this switched on)'}>
            <input form={formId} name="visible" type="checkbox" defaultChecked={bike.visible} aria-label={`Show ${bike.name} on the website`} />
            Web
          </label>
          {publishChannels.map((c) => {
            const on = bike.channels.includes(c.id);
            return (
              <span key={c.id} className={on ? 'on soon' : undefined} title={on ? `${c.label}: switched on, posts once ${c.needs} is connected` : `${c.label}: off`}>
                {short[c.id]}
              </span>
            );
          })}
        </div>
      </td>
      <td>
        {bike.warnings.length === 0 ? (
          bike.status === 'sold' || bike.status === 'archived' ? null : <span className="dms-ok">Ready</span>
        ) : (
          <div className="dms-warns" title={bike.warnings.map((w) => w.text).join('\n')}>
            {shown.map((w) => (
              <span key={w.key} className={`dms-warn ${w.level}`}>
                {w.text}
              </span>
            ))}
            {more > 0 && <span className="dms-warn more">+{more} more</span>}
          </div>
        )}
      </td>
      <td className="adm-actions">
        <form id={formId} action={action}>
          <input type="hidden" name="id" value={bike.id} />
          <button className="adm-btn adm-btn-sm" disabled={pending}>
            {pending ? 'Saving…' : 'Save'}
          </button>
        </form>
        <Link href={`/admin/stock/${bike.id}`} className="adm-link">
          Open
        </Link>
        {state && <span className={state.ok ? 'adm-ok' : 'adm-err'}>{state.ok ? 'Saved · live' : state.error}</span>}
      </td>
    </tr>
  );
}
