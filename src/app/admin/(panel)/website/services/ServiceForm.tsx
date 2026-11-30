'use client';
import { useActionState } from 'react';
import { workshopRates, type ServiceSlug, type ServiceContent } from '@/lib/service-content';
import { saveService } from './actions';

export function ServiceForm({ slug, content }: { slug: ServiceSlug; content: ServiceContent }) {
  const [message, action, pending] = useActionState(saveService, '');
  return <form action={action} className="adm-card">
    <h2>{slug.replaceAll('-', ' ')}</h2>
    <input type="hidden" name="slug" value={slug} />
    <label className="adm-field">Introduction<textarea name="intro" required maxLength={450} defaultValue={content.intro} /></label>
    <label className="adm-field">Service details<textarea name="body" rows={4} maxLength={4000} defaultValue={content.body} /></label>
    {slug === 'workshop' && <fieldset><legend>Confirmed workshop rates in pounds</legend><p>Leave a rate blank to invite enquiries. Collection is additional to the MOT fee. Diagnostics is per hour.</p>
      {workshopRates.map((label, i) => <label className="adm-field" key={label}>{label}<input name={'rate-' + i} type="number" min="0.01" max="99999.99" step="0.01" defaultValue={content.rates[i] ?? ''} /></label>)}</fieldset>}
    <button className="adm-btn" disabled={pending}>Save {slug.replaceAll('-', ' ')}</button> <span role="status">{message}</span>
  </form>;
}
