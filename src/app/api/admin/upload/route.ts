import { randomUUID } from 'node:crypto';
import { getUser, STAFF_ROLES } from '@/server/auth';
import { db } from '@/server/db';
import { validUpload } from '@/lib/admin-upload-policy';

export async function POST(request: Request) {
  const user = await getUser();
  const error = (message: string, status: number) => Response.json({ error: message }, { status });
  if (!user) return error('Sign in to upload files.', 401);
  if (!STAFF_ROLES.includes(user.role)) return error('Staff access is required.', 403);
  if (request.headers.get('origin') !== new URL(request.url).origin) return error('Refresh the admin page and try again.', 403);
  const body = await request.json().catch(() => null);
  const policy = typeof body?.path === 'string' ? validUpload(body.path, body.type, body.size) : null;
  if (!policy) return error('Check the file format and size. Images must be at most 8 MB and videos at most 50 MB.', 400);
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
      if (typeof ticket.url === 'string' && ticket.url.startsWith('/object/upload/sign/')) {
        return Response.json({ signedUrl: storage + ticket.url, url: `${storage}/object/public/${policy.bucket}/${path}` }, { headers: { 'Cache-Control': 'no-store' } });
      }
    }
  } catch {}
  return error('Staff media storage could not start the upload. Check the media buckets and try again.', 503);
}
