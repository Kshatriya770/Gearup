'use client';

import { useRouter } from 'next/navigation';
import { valuationHref } from '@/lib/valuation-prefill';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';

type Mode = 'px' | 'sell';

/** Home "What's your bike worth?" band with a part-exchange / sell toggle. */
export function ValuationSection({ copy }: { copy: Record<string, string> }) {
  const router = useRouter();
  const modes = Object.fromEntries((['px', 'sell'] as const).map(key => [key, {
    tab: copy[key + 'Tab'],
    title: <>{copy[key + 'Title']}<br />{copy[key + 'TitleLine2']}</>,
    text: copy[key + 'Text'],
    points: [1, 2, 3].map(n => copy[key + 'Point' + n]),
    boxTitle: copy[key + 'BoxTitle'],
    button: copy[key + 'Button'],
  }]));
  const [mode, setMode] = useState<Mode>('px');
  const c = modes[mode];

  return (
    <section className="val" id="value">
      <div className="wrap">
        <div className="vcopy">
          <div className="vp">
            <h2 className="disp">{c.title}</h2>
            <p>{c.text}</p>
            <ul>
              {c.points.map((p) => (
                <li key={p}>
                  <Icon name="check" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <form className="valbox" onSubmit={event => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          router.push(valuationHref(mode === 'px' ? '/part-exchange' : '/sell-your-bike', String(form.get('registration') ?? ''), String(form.get('mileage') ?? ''), String(form.get('condition') ?? '')));
        }}>
          <div className="vtabs" role="tablist">
            {(['px', 'sell'] as Mode[]).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={m === mode} className={m === mode ? 'on' : undefined} onClick={() => setMode(m)}>
                {modes[m].tab}
              </button>
            ))}
          </div>
          <h3>{c.boxTitle}</h3>
          <label className="sr" htmlFor="rg2">
            Registration
          </label>
          <div className="plate">
            <span>
              <i></i>UK
            </span>
            <input id="rg2" name="registration" placeholder="ENTER REG" maxLength={8} />
          </div>
          <div className="row">
            <div className="sel">
              <label className="sr" htmlFor="ml2">
                Mileage
              </label>
              <input id="ml2" name="mileage" placeholder="Mileage" inputMode="numeric" />
            </div>
            <div className="sel">
              <label className="sr" htmlFor="cd2">
                Condition
              </label>
              <select id="cd2" name="condition">
                <option>Condition</option>
                <option>Excellent</option>
                <option>Good</option>
                <option>Fair</option>
                <option>Needs work</option>
              </select>
              <Icon name="down" />
            </div>
          </div>
          <button className="btn btn-red">
            <span>{c.button}</span> <Icon name="right" />
          </button>
          <small>{copy.valuationFootnote}</small>
        </form>
      </div>
    </section>
  );
}
