import { config } from 'dotenv';
import { mediaBuckets, videoBucketLimit } from '../src/lib/admin-upload-policy';
import { MAX_VIDEO_BYTES, MIB } from '../src/lib/media-guide';

config({ path: '.env.local', quiet: true });

async function main() {
  const apply = process.argv.includes('--apply');
  const largeVideos = process.argv.includes('--large-videos');
  const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.');
  const endpoint = `${url}/storage/v1/bucket`;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  if (largeVideos) {
    const ref = /^([a-z0-9]+)\.supabase\.co$/.exec(new URL(url).hostname)?.[1];
    const token = process.env.SUPABASE_ACCESS_TOKEN;
    if (!ref || !token) throw new Error('Use the hosted project URL and a setup token with storage_config_read to check the global file limit.');
    const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/config/storage`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error(`Could not check the global file limit (HTTP ${response.status}).`);
    const { fileSizeLimit } = await response.json();
    if (!Number.isSafeInteger(fileSizeLimit) || fileSizeLimit < MAX_VIDEO_BYTES) {
      throw new Error(`500 MiB video uploads require a global limit of at least ${MAX_VIDEO_BYTES} bytes. Current limit: ${fileSizeLimit} bytes. No bucket settings were changed.`);
    }
  }
  for (const bucket of Object.values(mediaBuckets)) {
    if (bucket.name === process.env.LEAD_PHOTO_BUCKET) throw new Error('The staff and enquiry buckets must be separate.');
    const isVideo = bucket.name === mediaBuckets.videos.name;
    const maxBytes = isVideo && largeVideos ? MAX_VIDEO_BYTES : bucket.maxBytes;
    const bucketURL = `${endpoint}/${bucket.name}`;
    const result = await fetch(bucketURL, { headers });
    const stored = await result.json();
    if (result.ok) {
      if (!stored.public || stored.id !== bucket.name || !Array.isArray(stored.allowed_mime_types) ||
        [...stored.allowed_mime_types].sort().join(',') !== [...bucket.types].sort().join(',')) {
        throw new Error(`Review the visibility and MIME restrictions for ${bucket.name}.`);
      }
      if (stored.file_size_limit === maxBytes ||
          (isVideo && !largeVideos && stored.file_size_limit === MAX_VIDEO_BYTES)) {
        console.log(`${bucket.name} ready (${stored.file_size_limit / MIB} MiB)`);
        continue;
      }
      if (!isVideo || !largeVideos || stored.file_size_limit !== bucket.maxBytes) throw new Error(`Review the existing limit for ${bucket.name}.`);
      if (!apply) throw new Error(`${bucket.name} currently allows 50 MiB. Add --apply to raise it to 500 MiB.`);
      const updated = await fetch(bucketURL, { method: 'PUT', headers, body: JSON.stringify({
        public: true, allowed_mime_types: bucket.types, file_size_limit: maxBytes,
      }) });
      if (!updated.ok) throw new Error(`Could not update ${bucket.name} (${updated.status}).`);
      const verified = await fetch(bucketURL, { headers });
      if (!verified.ok || videoBucketLimit(await verified.json()) !== maxBytes) throw new Error('Could not verify the new video limit.');
      console.log(`${bucket.name} ready (500 MiB)`);
      continue;
    }
    if (result.status !== 404 && Number(stored.statusCode) !== 404) throw new Error(`Could not inspect ${bucket.name} (${result.status}).`);
    if (!apply) { console.log(`${bucket.name} missing; use --apply to create it.`); continue; }
    const created = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({
      id: bucket.name, name: bucket.name, public: true, file_size_limit: maxBytes, allowed_mime_types: bucket.types,
    }) });
    if (!created.ok) throw new Error(`Could not create ${bucket.name} (${created.status}).`);
    console.log(`Created ${bucket.name} (${maxBytes / MIB} MiB)`);
  }
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
