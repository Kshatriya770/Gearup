/** Private application-schema backup. Never writes a backup to GitHub artifacts.
 * Requires BACKUP_DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY for --upload.
 * Local: node scripts/backup-database.mjs --output-dir=/private/path
 * --upload sends the dump to the private gearup-backups bucket, keeping seven daily copies.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
async function main() {
  const raw = process.env.BACKUP_DATABASE_URL;
  if (!raw) throw new Error('Set BACKUP_DATABASE_URL explicitly to the database to back up.');
  const u = new URL(raw);
  if (!['postgres:', 'postgresql:'].includes(u.protocol)) throw new Error('Invalid database URL.');
  const upload = process.argv.includes('--upload');
  const suppliedDir = process.argv.find(a => a.startsWith('--output-dir='))?.slice(13);
  process.umask(0o077);
  const dir = suppliedDir ? path.resolve(suppliedDir) : fs.mkdtempSync(path.join(os.tmpdir(), 'gearup-backup-'));
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  // Stage beside the destination so failed or concurrent attempts cannot truncate a good dump.
  const staging = fs.mkdtempSync(path.join(dir, '.pending-'));
  try {
    const key = `database/${new Date().toISOString().slice(0, 10)}.dump`;
    const name = key.split('/')[1];
    const file = path.join(staging, name);
    const args = ['--format=custom', '--schema=public', '--no-owner', '--no-acl', '--lock-wait-timeout=10000', `--file=${file}`];
    const result = spawnSync('pg_dump', args, { env: { ...process.env, PGHOST: u.hostname, PGPORT: u.port || '5432', PGDATABASE: decodeURIComponent(u.pathname.slice(1)), PGUSER: decodeURIComponent(u.username), PGPASSWORD: decodeURIComponent(u.password), PGSSLMODE: ['localhost','127.0.0.1'].includes(u.hostname) ? 'disable' : 'require', PGCONNECT_TIMEOUT: '15' }, encoding: 'utf8', timeout: 120000 });
    if (result.status !== 0) { if (fs.existsSync(file)) fs.unlinkSync(file); throw new Error(`pg_dump failed (${result.status ?? result.error?.code}). Check database access and pg_dump version.`); }
    fs.chmodSync(file, 0o600);
    const body = fs.readFileSync(file);
    if (suppliedDir || !upload) fs.renameSync(file, path.join(dir, name));
    const sha256 = createHash('sha256').update(body).digest('hex');
    const report = { at: new Date().toISOString(), schema: 'public', bytes: body.length, sha256, uploaded: false, includesStorageFiles: false };
    if (upload) {
      const base = process.env.SUPABASE_URL, token = process.env.SUPABASE_SERVICE_ROLE_KEY, bucket = 'gearup-backups';
      if (!base || !token) throw new Error('Storage credentials are missing.');
      const headers = { authorization: `Bearer ${token}`, apikey: token };
      const req = (url, opts = {}) => fetch(`${base}/storage/v1/${url}`, { ...opts, headers: { ...headers, ...opts.headers }, signal: AbortSignal.timeout(60000) });
      let res = await req(`bucket/${bucket}`);
      if (res.status === 404 || (res.status === 400 && (await res.clone().json()).message === 'Bucket not found')) {
        res = await req('bucket', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: bucket, name: bucket, public: false, file_size_limit: 52428800, allowed_mime_types: ['application/octet-stream'] }) });
        if (!res.ok) throw new Error(`Private backup bucket creation failed (${res.status}).`);
        res = await req(`bucket/${bucket}`);
      }
      const config = await res.json();
      if (!res.ok || config.public !== false) throw new Error('Backup bucket must exist and be private.');
      res = await req(`object/${bucket}/${key}`, { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-upsert': 'true' }, body });
      if (!res.ok) throw new Error(`Backup upload failed (${res.status}).`);
      // Read back the private object and verify bytes before retention cleanup.
      res = await req(`object/${bucket}/${key}`);
      const check = Buffer.from(await res.arrayBuffer());
      if (!res.ok || createHash('sha256').update(check).digest('hex') !== sha256) throw new Error('Backup read-back checksum failed.');
      report.uploaded = true;
      const list = await req(`object/list/${bucket}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prefix: 'database', limit: 100, sortBy: { column: 'name', order: 'desc' } }) });
      if (!list.ok) throw new Error(`Backup retention listing failed (${list.status}). Backup is stored.`);
      const objects = await list.json();
      const expired = objects.filter(o => /^\d{4}-\d{2}-\d{2}\.dump$/.test(o.name)).sort((a,b) => b.name.localeCompare(a.name)).slice(7).map(o => `database/${o.name}`);
      if (expired.length) { const del = await req(`object/${bucket}`, { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prefixes: expired }) }); if (!del.ok) throw new Error('Backup is stored, but old-copy cleanup failed.'); }
    }
    console.log(JSON.stringify(report));
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
    if (!suppliedDir && upload) fs.rmSync(dir, { recursive: true, force: true });
  }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
