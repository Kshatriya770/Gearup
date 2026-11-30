import { config } from 'dotenv';
import { mediaBuckets } from '../src/lib/admin-upload-policy';

config({ path: '.env.local', quiet: true });

async function main() {
  const apply = process.argv.includes('--apply');
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.');
  const endpoint = `${url}/storage/v1/bucket`;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  for (const bucket of Object.values(mediaBuckets)) {
    if (bucket.name === process.env.LEAD_PHOTO_BUCKET) throw new Error('The staff and enquiry buckets must be separate.');
    const result = await fetch(`${endpoint}/${bucket.name}`, { headers });
    const stored = await result.json();
    if (result.ok) {
      if (!stored.public || Number(stored.file_size_limit) !== bucket.maxBytes ||
        [...stored.allowed_mime_types ?? []].sort().join(',') !== [...bucket.types].sort().join(',')) {
        throw new Error(`Existing ${bucket.name} settings differ. Review its visibility, file limit and MIME types.`);
      }
      console.log(`${bucket.name} ready`);
      continue;
    }
    if (result.status !== 404 && Number(stored.statusCode) !== 404) throw new Error(`Could not inspect ${bucket.name} (${result.status}).`);
    if (!apply) { console.log(`${bucket.name} missing; use --apply to create it.`); continue; }
    const created = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({
      id: bucket.name, name: bucket.name, public: true, file_size_limit: bucket.maxBytes, allowed_mime_types: bucket.types,
    }) });
    if (!created.ok) throw new Error(`Could not create ${bucket.name} (${created.status}).`);
    console.log(`Created ${bucket.name}`);
  }
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
