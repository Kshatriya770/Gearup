'use client';

import { usePathname } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Icon } from '@/components/ui/Icon';

/** Stock-interest request for staff follow-up. Creates a stock_alert lead in the CRM. */
export function AlertForm({ doneText = 'Request saved. Our team will review what you are looking for.' }: { doneText?: string }) {
  const pathname = usePathname();
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const contact = String(form.get('contact') ?? '').trim();
    const isEmail = contact.includes('@');
    setState('sending');
    setError('');
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'stock_alert',
        email: isEmail ? contact : undefined,
        phone: isEmail ? undefined : contact,
        fields: { 'Looking for': String(form.get('style') ?? 'Any style'), 'Stock follow-up requested': 'Yes' },
        sourcePage: pathname,
        marketingConsent: false,
        website: String(form.get('gu_hp_ref') ?? ''),
      }),
    }).catch(() => null);
    if (res?.ok) {
      setState('done');
      return;
    }
    const data = await res?.json().catch(() => null);
    setError(data?.error ?? 'Something went wrong. Please try again or contact the showroom.');
    setState('idle');
  }

  return (
    <form className="alertform" onSubmit={submit} data-react="1">
      {state === 'done' ? (
        <div className="success alert-done" role="status" style={{ gridColumn: '1/-1' }}>
          <Icon name="check" />
          {doneText}
        </div>
      ) : (
        <>
          <div className="sel">
            <label className="sr" htmlFor="al1">
              Style
            </label>
            <select id="al1" name="style">
              <option>Any style</option>
              <option>Adventure</option>
              <option>Naked</option>
              <option>Sportsbike</option>
              <option>125cc</option>
            </select>
            <Icon name="down" />
          </div>
          <div>
            <label className="sr" htmlFor="al2">
              Email or mobile
            </label>
            <input id="al2" name="contact" placeholder="Email or mobile" required />
          </div>
          {/* hidden from people; bots fill it */}
          <input type="text" name="gu_hp_ref" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
          <button className="btn btn-red" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Send request'}
          </button>
          {error && (
            <p role="alert" style={{ gridColumn: '1/-1', color: 'var(--red)', fontSize: 14, margin: 0 }}>
              {error}
            </p>
          )}
        </>
      )}
    </form>
  );
}
