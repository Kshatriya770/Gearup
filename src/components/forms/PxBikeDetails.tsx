'use client';

import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';

type Found = { make?: string; model?: string; variant?: string; year?: number; engineCc?: number; colour?: string; test?: boolean };

const thisYear = new Date().getFullYear();

/**
 * "Your bike" for the part-exchange valuation (Rahim, 9 Dec). The registration lookup fills make, model,
 * year, engine size and colour; customers without the registration fill them in by hand.
 */
export function PxBikeDetails({ registration = '', mileage = '' }: { registration?: string; mileage?: string }) {
  const [noReg, setNoReg] = useState(false);
  const [state, setState] = useState<'idle' | 'looking' | 'found' | 'manual'>('idle');
  const [message, setMessage] = useState('');
  const [test, setTest] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  function fill(found: Found) {
    const set = (id: string, value: string | number | undefined) => {
      const el = box.current?.querySelector<HTMLInputElement>(`#${id}`);
      if (el && value !== undefined && value !== '') el.value = String(value);
    };
    set('pxmake', found.make);
    set('pxmodel', [found.model, found.variant].filter(Boolean).join(' '));
    set('pxyear', found.year);
    set('pxcc', found.engineCc);
    set('pxcol', found.colour);
  }

  async function lookup() {
    const reg = box.current?.querySelector<HTMLInputElement>('#dr')?.value.trim() ?? '';
    if (reg.replace(/\s/g, '').length < 2) {
      setMessage('Enter your registration first.');
      return;
    }
    setState('looking');
    setMessage('');
    const res = await fetch(`/api/vehicle-lookup?reg=${encodeURIComponent(reg)}`).catch(() => null);
    const data = (await res?.json().catch(() => null)) as (Found & { error?: string; manual?: boolean }) | null;
    if (res?.ok && data?.make) {
      fill(data);
      setTest(Boolean(data.test));
      setState('found');
      setMessage('We found your bike. Check the details below and change anything that is not right.');
    } else {
      setState('manual');
      setMessage(data?.error ?? 'The lookup is not available right now. Fill in your bike’s details below.');
    }
  }

  return (
    <div ref={box} className="form mt2 px-bike">
      {!noReg && (
        <div className="px-reg">
          <div className="fl">
            <label htmlFor="dr">Registration</label>
            <div className="px-reg-row">
              <div className="plate" style={{ height: '52px', border: '2px solid #d8b200' }}>
                <span><i></i>UK</span>
                <input
                  id="dr"
                  defaultValue={registration}
                  placeholder="AB12 CDE"
                  maxLength={8}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void lookup();
                    }
                  }}
                />
              </div>
              <button type="button" className="btn btn-ink" onClick={() => void lookup()} disabled={state === 'looking'}>
                {state === 'looking' ? 'Finding…' : 'Find my bike'} <Icon name="search" />
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        className="px-noreg"
        onClick={() => {
          setNoReg((v) => !v);
          setMessage('');
          setState('idle');
        }}
      >
        {noReg ? 'I have the registration' : 'I don’t have the registration number'}
      </button>
      {message && (
        <p className={state === 'found' ? 'px-msg ok' : 'px-msg'} role="status">
          <Icon name={state === 'found' ? 'check' : 'info'} />
          {message}
          {state === 'found' && test && <b> (test mode: sample data)</b>}
        </p>
      )}
      <div className="frow three">
        <div className="fl"><label htmlFor="pxmake">Make</label><input id="pxmake" placeholder="e.g. Yamaha" /></div>
        <div className="fl"><label htmlFor="pxmodel">Model</label><input id="pxmodel" placeholder="e.g. MT-125" /></div>
        <div className="fl"><label htmlFor="pxyear">Year</label><input id="pxyear" placeholder={`e.g. ${thisYear - 4}`} inputMode="numeric" maxLength={4} /></div>
      </div>
      <div className="frow three">
        <div className="fl"><label htmlFor="pxcc">Engine size (cc)</label><input id="pxcc" placeholder="e.g. 125" inputMode="numeric" /></div>
        <div className="fl"><label htmlFor="pxcol">Colour</label><input id="pxcol" placeholder="e.g. Blue" /></div>
        <div className="fl"><label htmlFor="dm">Mileage</label><input id="dm" defaultValue={mileage} placeholder="e.g. 8,500" inputMode="numeric" /></div>
      </div>
    </div>
  );
}
