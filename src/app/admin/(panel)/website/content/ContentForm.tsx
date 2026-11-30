'use client';

import { useActionState } from 'react';
import { PageCopyFields } from '@/components/admin/PageCopyFields';
import { publicPages, type PublicPageSlug } from '@/lib/public-page-content';
import { savePageContent } from './actions';

export function ContentForm({ slug, copy, revision }: { slug: PublicPageSlug; copy: Record<string, string>; revision: string }) {
  const [message, action, pending] = useActionState(savePageContent, '');
  return <form action={action} onReset={event => event.preventDefault()} className="adm-card">
    <h2>{publicPages[slug].label} page</h2>
    <p>Edit the wording below, then save to publish it. Links, form fields, consent declarations and calculations keep their existing behaviour.</p>
    <input type="hidden" name="slug" value={slug} />
    <input type="hidden" name="revision" value={revision} />
    <PageCopyFields groups={publicPages[slug].groups} copy={copy} />
    <button className="adm-btn" disabled={pending}>{pending ? 'Saving…' : 'Save page content'}</button>
    <p role="status">{message}</p>
  </form>;
}
