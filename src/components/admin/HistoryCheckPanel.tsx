'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { runHistoryCheck, type CheckResult } from '@/app/admin/(panel)/stock/check-actions';

export type CheckRow = { id: string; createdAt: string; clear: boolean; live: boolean; registration: string };

/** Experian AutoCheck through One Auto, on the bike's edit page. Each check is kept and can be printed as a GearUp PDF. */
export function HistoryCheckPanel({ bikeId, registration, connected, live, checks }: { bikeId: string; registration: string | null; connected: boolean; live: boolean; checks: CheckRow[] }) {
  const router = useRouter();
  const [state, setState] = useState<CheckResult>(null);
  const [pending, start] = useTransition();

  function run() {
    const cost = live ? 'This uses £2 of One Auto credit.' : 'Test mode: One Auto returns sample data and nothing is charged.';
    if (!window.confirm(`Run an Experian history check on ${registration}?\n\n${cost}`)) return;
    start(async () => {
      const result = await runHistoryCheck(bikeId);
      setState(result);
      if (result?.ok) {
        window.open(`/admin/checks/${result.checkId}`, '_blank', 'noopener');
        router.refresh();
      }
    });
  }

  return (
    <section className="adm-card adm-sec adm-checks">
      <div className="adm-sec-head">
        <div>
          <h2>History check</h2>
          <p className="adm-muted">Experian AutoCheck: finance, stolen, write-off, high risk, scrapped, plate, colour and keeper changes. Each check is saved here as a GearUp report you can print or save as a PDF.</p>
        </div>
      </div>
      {!connected ? (
        <p className="adm-muted">One Auto isn&apos;t connected yet.</p>
      ) : !registration ? (
        <p className="adm-muted">Add the registration above and save the bike to run a check.</p>
      ) : (
        <>
          {!live && <p className="adm-notice">Test mode: checks return One Auto sample data, not this bike, and cost nothing.</p>}
          <button type="button" className="adm-btn adm-btn-red" onClick={run} disabled={pending}>
            {pending ? 'Checking…' : `Run history check${live ? ' (£2)' : ''}`}
          </button>
        </>
      )}
      {state && !state.ok && <p className="adm-err" role="status">{state.error}</p>}
      {state?.ok && <p className={state.clear ? 'adm-ok' : 'adm-err'} role="status">{state.clear ? 'Check complete: nothing recorded against this bike.' : 'Check complete: problems found. Open the report below.'}</p>}
      {checks.length > 0 && (
        <ul className="adm-checklist">
          {checks.map((c) => (
            <li key={c.id}>
              <span className={`adm-pill ${c.clear ? 's-available' : 's-reserved'}`}>{c.clear ? 'Clear' : 'Problems found'}</span>
              <span>
                {new Date(c.createdAt).toLocaleDateString('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'short', year: 'numeric' })} · {c.registration}
                {!c.live && ' · test'}
              </span>
              <a href={`/admin/checks/${c.id}`} target="_blank" rel="noopener" className="adm-link">
                View report ↗
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
