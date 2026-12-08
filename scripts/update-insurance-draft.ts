/** Replace the obsolete, unpublished IAR template with the supplied affiliate disclosure. */
import { config } from 'dotenv';
import { readFileSync, writeFileSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

config({ path: '.env.local', quiet: true });
const production = process.argv.includes('--production');
const url = production ? process.env.PROD_DATABASE_URL : process.env.DATABASE_URL;
if (!url) throw new Error('Database connection is missing.');
if (!production && !['localhost', '127.0.0.1'].includes(new URL(url).hostname)) throw new Error('Use --production explicitly for a remote database.');
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
async function main() {
try {
  const before = await db.setting.findUnique({ where: { key: 'page:insurance' } });
  const value = before?.value as { body?: string; published?: boolean } | undefined;
  const body = readFileSync('prisma/legal-drafts/insurance.md', 'utf8');
  if (value?.published) throw new Error('Existing notice is published; review it before replacing it.');
  if (value?.body && !value.body.includes('[Insurance partner legal name]') && value.body !== body) throw new Error('Existing draft has changed; review it before replacing it.');
  writeFileSync(`/tmp/gearup-insurance-before-${production ? 'production' : 'local'}.json`, JSON.stringify(before), { mode: 0o600, flag: 'wx' });
  await db.$transaction(async tx => {
    const current = await tx.setting.findUnique({ where: { key: 'page:insurance' } });
    if (JSON.stringify(current?.value) !== JSON.stringify(before?.value)) throw new Error('Draft changed during update.');
    const data = { title: 'Insurance Information Notice (IDD)', body, published: false, updatedAt: new Date().toISOString() };
    await tx.setting.upsert({ where: { key: 'page:insurance' }, create: { key: 'page:insurance', value: data }, update: { value: data } });
  });
  console.log(`Updated ${production ? 'production' : 'local'} insurance draft; kept unpublished.`);
} finally {
  await db.$disconnect();
}
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
