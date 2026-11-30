'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import type { ServiceSlug, ServiceContent } from '@/lib/service-content';
import type { PageCopyGroups } from '@/lib/page-copy';
import { PageCopyFields } from '@/components/admin/PageCopyFields';
import { saveService } from './actions';

type Props = { slug: ServiceSlug; content: ServiceContent; revision: string; groups: PageCopyGroups; rateLabels: string[] };

export function ServiceForm({ slug, content, revision, groups, rateLabels }: Props) {
  const [message, action, pending] = useActionState(saveService, '');
  const title = slug.replaceAll('-', ' ');
  return <form action={action} onReset={event => event.preventDefault()} className="adm-card adm-service-editor">
    <h2>{title}</h2>
    <Link href={'/' + slug} target="_blank">View public page ↗</Link>
    <input type="hidden" name="slug" value={slug} />
    <input type="hidden" name="revision" value={revision} />
    <label className="adm-field">Introduction<textarea name="intro" required maxLength={450} defaultValue={content.intro} /></label>
    <label className="adm-field">Service details<textarea name="body" rows={4} maxLength={4000} defaultValue={content.body} /></label>
    {rateLabels.length > 0 && <fieldset><legend>Confirmed workshop rates in pounds</legend><p>Leave a rate blank to invite enquiries. Collection is additional to the MOT fee. Diagnostics is per hour.</p>
      {rateLabels.map((label, i) => <label className="adm-field" key={label}>{label}<input name={'rate-' + i} type="number" min="0.01" max="99999.99" step="0.01" defaultValue={content.rates[i] ?? ''} /></label>)}</fieldset>}
    <PageCopyFields groups={groups} copy={content.copy} />
    <div><button className="adm-btn" disabled={pending}>Save {title}</button> <span role="status">{message}</span></div>
  </form>;
}
