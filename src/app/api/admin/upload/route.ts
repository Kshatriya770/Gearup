import { randomUUID } from 'node:crypto';
import { getUser, STAFF_ROLES } from '@/server/auth';
import { db } from '@/server/db';
import { adminUploadPolicy, mediaBuckets, validUpload } from '@/lib/admin-upload-policy';
import { DEFAULT_VIDEO_BYTES, MIB } from '@/lib/media-guide';
import { staffVideoMaxBytes } from '@/server/services/staff-media';

export async function POST(request: Request) {
  const user = await getUser();
  const error = (message: string, status: number) => Response.json({ error: message }, { status });
  if (!user) return error('Sign in to upload files.', 401);
  if (!STAFF_ROLES.includes(user.role)) return error('Staff access is required.', 403);
  const urlOrigin = new URL(request.url);
  // Next may normalize a loopback address to localhost. Host retains the browser's authority.
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || (origin !== urlOrigin.origin && (!host || origin !== `${urlOrigin.protocol}//${host}`))) {
    return error('Refresh the admin page and try again.', 403);
  }
  const body = await request.json().catch(() => null);
  const target = typeof body?.path === 'string' && adminUploadPolicy(body.path);
  if (!target) return error('Choose a supported file for this upload.', 400);
  const video = target.bucket === mediaBuckets.videos.name;
  const videoMax = video ? await staffVideoMaxBytes() : DEFAULT_VIDEO_BYTES;
  if (video && !videoMax) return error('Video storage is unavailable. Try again or paste a YouTube or Vimeo link.', 503);
  const policy = validUpload(body.path, body.type, body.size, videoMax);
  if (!policy) {
    const guidance = video ? `Choose an MP4, MOV or WebM up to ${Math.floor(videoMax / MIB)} MiB.` : 'Choose a supported image up to 8 MiB.';
    return error(guidance, 400);
  }
  if (policy.bikeId && !await db.bike.findUnique({ where: { id: policy.bikeId }, select: { id: true } })) {
    return error('Save the bike before adding media.', 404);
  }
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || policy.bucket === process.env.LEAD_PHOTO_BUCKET) return error('Staff media storage is unavailable.', 503);
  const path = body.path.replace(/[^/]+$/, `${randomUUID()}.${body.path.split('.').pop().toLowerCase()}`);
  const storage = `${url}/storage/v1`;
  try {
    const response = await fetch(`${storage}/object/upload/sign/${policy.bucket}/${path}`, {
      method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: '{}',
    });
    if (response.ok) {
      const ticket = await response.json();
      const prefix = `/object/upload/sign/${policy.bucket}/${path}?`;
      if (typeof ticket.url === 'string' && ticket.url.startsWith(prefix)) {
        const signedUrl = new URL(storage + ticket.url);
        const signature = signedUrl.searchParams.get('token');
        if (!signature) throw new Error('Invalid upload ticket');
        const location = { url: `${storage}/object/public/${policy.bucket}/${path}`, signedUrl: signedUrl.href };
        const headers = { 'Cache-Control': 'no-store' };
        if (!video) return Response.json(location, { headers });
        const endpoint = new URL(`${storage}/upload/resumable/sign`);
        endpoint.hostname = endpoint.hostname.replace(/^([a-z0-9-]+)\.supabase\.co$/, '$1.storage.supabase.co');
        return Response.json({ ...location, resumable: { endpoint: endpoint.href, signature, bucket: policy.bucket, path } }, { headers });
      }
    }
  } catch {}
  return error('Staff media storage could not start the upload. Check the media buckets and try again.', 503);
}
