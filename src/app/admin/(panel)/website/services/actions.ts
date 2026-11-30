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
  const key = 'service:' + slug;
  await db.$transaction([
    db.setting.upsert({ where: { key }, create: { key, value }, update: { value } }),
    db.auditLog.create({ data: { userId: staff.id, action: 'cms.service', entity: 'cms', entityId: key } }),
  ]);
  updateTag(CMS_TAG);
  revalidatePath('/' + slug);
  return 'Saved. The website is updated.';
}
