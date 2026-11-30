import 'server-only';
import { unstable_cache } from 'next/cache';
import { db } from '@/server/db';
import { CMS_TAG } from './cms';
import { publicPages, type PublicPageSlug } from '@/lib/public-page-content';
import { resolvePageCopy } from '@/lib/page-copy';

const savedPage = unstable_cache(
  (slug: PublicPageSlug) => db.setting.findUnique({ where: { key: 'content:' + slug } }),
  ['public-page-copy', process.env.VERCEL_DEPLOYMENT_ID ?? 'local'],
  { tags: [CMS_TAG] },
);

export async function getPageContent(slug: PublicPageSlug, fresh = false): Promise<Record<string, string>> {
  const row = fresh ? await db.setting.findUnique({ where: { key: 'content:' + slug } }) : await savedPage(slug);
  return resolvePageCopy(publicPages[slug].groups, row?.value);
}

export async function getPageEditor(slug: PublicPageSlug) {
  const row = await db.setting.findUnique({ where: { key: 'content:' + slug } });
  return { copy: resolvePageCopy(publicPages[slug].groups, row?.value), revision: row?.updatedAt.toISOString() ?? '' };
}
