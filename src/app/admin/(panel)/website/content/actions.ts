'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { requireStaff } from '@/server/auth';
import { db } from '@/server/db';
import { CMS_TAG } from '@/server/services/cms';
import { isPublicPageSlug, publicPages } from '@/lib/public-page-content';
import { parsePageCopy } from '@/lib/page-copy';

export async function savePageContent(_previous: string, form: FormData) {
  const staff = await requireStaff(['manager', 'admin']);
  const slug = String(form.get('slug'));
  if (!isPublicPageSlug(slug)) return 'Unknown page.';
  const value = parsePageCopy(publicPages[slug].groups, form);
  if (typeof value === 'string') return value;
  const revision = form.get('revision');
  if (typeof revision !== 'string' || (revision && !Number.isFinite(Date.parse(revision)))) return 'Reload the page and try again.';
  const key = 'content:' + slug;
  const saved = await db.$transaction(async tx => {
    const result = revision
      ? await tx.setting.updateMany({ where: { key, updatedAt: new Date(revision) }, data: { value } })
      : await tx.setting.createMany({ data: [{ key, value }], skipDuplicates: true });
    if (!result.count) return false;
    await tx.auditLog.create({ data: { userId: staff.id, action: 'cms.content', entity: 'cms', entityId: key } });
    return true;
  });
  if (!saved) return 'Another editor saved this page. Copy your changes, reload, then apply them to the latest version.';
  updateTag(CMS_TAG);
  revalidatePath(publicPages[slug].path);
  revalidatePath('/admin/website/content');
  return 'Saved. The website is updated.';
}
