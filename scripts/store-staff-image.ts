import { randomUUID } from 'node:crypto';
import { validUpload } from '../src/lib/admin-upload-policy';

/** Upload an image from an operator-run importer using the same policies as the DMS. */
export async function storeStaffImage(path: string, bytes: ArrayBuffer | Buffer, type: string) {
  const policy = validUpload(path, type, bytes.byteLength);
  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!policy || !type.startsWith('image/')) throw new Error('Unsupported image format, size or destination.');
  if (!base || !key || policy.bucket === process.env.LEAD_PHOTO_BUCKET) throw new Error('Staff media storage is unavailable.');
  const destination = `${policy.bucket}/${path.replace(/[^/]+$/, randomUUID() + '.' + path.split('.').pop())}`;
  const response = await fetch(`${base}/storage/v1/object/${destination}`, {
    method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': type },
    body: new Uint8Array(bytes instanceof ArrayBuffer ? bytes : Uint8Array.from(bytes).buffer),
  });
  if (!response.ok) throw new Error(`Staff image upload failed (${response.status}).`);
  return { url: `${base}/storage/v1/object/public/${destination}` };
}
