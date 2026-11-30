import 'server-only';
import { unstable_cache } from 'next/cache';
import { normaliseNavigation } from '@/lib/navigation-content';
import { db } from '@/server/db';
import { CMS_TAG } from './cms';

async function read() { return normaliseNavigation((await db.setting.findUnique({ where: { key: 'navigation' } }))?.value); }
const cached = unstable_cache(read, ['navigation', process.env.VERCEL_DEPLOYMENT_ID ?? 'local'], { tags: [CMS_TAG] });
export const getNavigation = (fresh = false) => fresh ? read() : cached();
