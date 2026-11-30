import 'server-only';
import { del } from '@vercel/blob';
import { adminUploadPolicy, mediaBuckets, videoBucketLimit } from '@/lib/admin-upload-policy';

/** Only remove objects belonging to the expected public media folder. */
export async function removeStaffMedia(value: string, folders: string[]) {
  const parsed = URL.parse(value);
  if (!parsed || parsed.protocol !== 'https:') return;
  if (parsed.hostname.endsWith('.blob.vercel-storage.com')) {
    if (folders.some((folder) => parsed.pathname.startsWith('/' + folder))) await del(value);
    return;
  }
  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key || parsed.origin !== new URL(base).origin) return;
  for (const bucket of Object.values(mediaBuckets)) {
    const prefix = `/storage/v1/object/public/${bucket.name}/`;
    if (bucket.name === process.env.LEAD_PHOTO_BUCKET || !parsed.pathname.startsWith(prefix)) continue;
    const path = parsed.pathname.slice(prefix.length);
    if (adminUploadPolicy(path)?.bucket !== bucket.name || !folders.some((folder) => path.startsWith(folder))) return;
    const res = await fetch(`${base}/storage/v1/object/${bucket.name}`, {
      method: 'DELETE', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes: [path] }),
    });
    if (!res.ok) throw new Error('Staff media cleanup failed.');
  }
}

export async function staffVideoMaxBytes() {
  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = mediaBuckets.videos.name;
  if (!base || !key || bucket === process.env.LEAD_PHOTO_BUCKET) return 0;
  try {
    const response = await fetch(`${base}/storage/v1/bucket/${bucket}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: 'no-store', signal: AbortSignal.timeout(5000),
    });
    return response.ok ? videoBucketLimit(await response.json()) : 0;
  } catch {
    return 0;
  }
}
