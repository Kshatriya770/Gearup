'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { requireStaff } from '@/server/auth';
import { db } from '@/server/db';
import { CMS_TAG } from '@/server/services/cms';
import { isServiceSlug, parseServiceForm } from '@/lib/service-content';

export async function saveService(_previous: string, form: FormData) {
  const staff = await requireStaff(['manager', 'admin']);
  const slug = String(form.get('slug'));
  if (!isServiceSlug(slug)) return 'Unknown service.';
  const value = parseServiceForm(slug, form);
  if (typeof value === 'string') return value;
  const revision = form.get('revision');
  if (typeof revision !== 'string' || (revision && !Number.isFinite(Date.parse(revision)))) return 'Reload the page and try again.';
  const key = 'service:' + slug;
  const saved = await db.$transaction(async tx => {
    const result = revision
      ? await tx.setting.updateMany({ where: { key, updatedAt: new Date(revision) }, data: { value } })
      : await tx.setting.createMany({ data: [{ key, value }], skipDuplicates: true });
    if (!result.count) return false;
    await tx.auditLog.create({ data: { userId: staff.id, action: 'cms.service', entity: 'cms', entityId: key } });
    return true;
  });
  if (!saved) return 'Another editor saved this page. Copy your changes, reload, then apply them to the latest version.';
  updateTag(CMS_TAG);
  revalidatePath('/' + slug);
  revalidatePath('/admin/website/services');
  return 'Saved. The website is updated.';
}
