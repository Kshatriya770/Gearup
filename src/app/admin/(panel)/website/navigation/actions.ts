'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { navigationGroups, normaliseNavigation } from '@/lib/navigation-content';
import { requireStaff } from '@/server/auth';
import { db } from '@/server/db';
import { CMS_TAG } from '@/server/services/cms';

export async function saveNavigation(_previous: { ok: boolean; message: string } | null, form: FormData) {
  const user = await requireStaff(['manager', 'admin']);
  const value: Record<string, { href: string; label: string; order: number; visible: boolean }[]> = {};
  for (const group of navigationGroups) {
    value[group.key] = [];
    for (const [i, item] of group.items.entries()) {
      const prefix = `${group.key}-${i}`;
      const label = String(form.get(`${prefix}-label`) ?? '').trim();
      const orderText = String(form.get(`${prefix}-order`) ?? '').trim();
      const order = Number(orderText);
      if (!label || label.length > 28 || !/^\d+$/.test(orderText) || !Number.isSafeInteger(order) || order > 100) return { ok: false, message: 'Use labels of 1–28 characters and whole-number positions from 0 to 100.' };
      value[group.key].push({ href: item.href, label, order, visible: form.get(`${prefix}-visible`) === 'on' });
    }
    if (!value[group.key].some(item => item.visible)) return { ok: false, message: 'Keep at least one visible link in each menu.' };
  }
  const data = normaliseNavigation(value);
  await db.$transaction([
    db.setting.upsert({ where: { key: 'navigation' }, create: { key: 'navigation', value: data }, update: { value: data } }),
    db.auditLog.create({ data: { userId: user.id, action: 'cms.navigation', entity: 'cms', entityId: 'navigation' } }),
  ]);
  updateTag(CMS_TAG);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Saved. Website menus are updated.' };
}
