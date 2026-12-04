import 'server-only';
import { unstable_cache } from 'next/cache';
import { normaliseNavigation } from '@/lib/navigation-content';
import { db } from '@/server/db';
import { CMS_TAG } from './cms';

async function read() { return normaliseNavigation((await db.setting.findUnique({ where: { key: 'navigation' } }))?.value); }
/** The header is also on the error and 404 pages, so fall back to the default menu if the database is unavailable. */
const safeRead = () => read().catch((error) => { console.error('navigation: using default menu', error); return normaliseNavigation(undefined); });
const cached = unstable_cache(safeRead, ['navigation', process.env.VERCEL_DEPLOYMENT_ID ?? 'local'], { tags: [CMS_TAG] });
export const getNavigation = (fresh = false) => fresh ? safeRead() : cached();
