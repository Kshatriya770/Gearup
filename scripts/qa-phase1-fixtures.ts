import { config } from 'dotenv';
import { randomUUID } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { hashPassword } from 'better-auth/crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

config({ path: '.env.local', quiet: true });
const url = new URL(process.env.DATABASE_URL ?? '');
if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.pathname !== '/gearup_local') throw new Error('QA fixtures only run against gearup_local.');
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.toString() }) });
const statePath = '/tmp/gearup-phase1-qa-state.json';

async function main() {
  if (process.argv[2] === 'cleanup') {
    if (!existsSync(statePath)) return;
    const ids = JSON.parse(readFileSync(statePath, 'utf8'));
    await db.auditLog.deleteMany({ where: { entityId: { in: [ids.bikeId, ids.blankBikeId] } } });
    await db.order.deleteMany({ where: { id: ids.orderId } });
    await db.lead.deleteMany({ where: { id: ids.leadId } });
    await db.bike.deleteMany({ where: { id: { in: [ids.bikeId, ids.blankBikeId] }, slug: { startsWith: 'phase1-qa-' } } });
    await db.customer.deleteMany({ where: { id: ids.customerId, email: 'phase1-qa@example.invalid' } });
    await db.user.deleteMany({ where: { id: ids.userId, email: 'phase1-qa@example.invalid' } });
    console.log('Removed only the Phase 1 QA fixtures.');
    return;
  }
  if (await db.user.findUnique({ where: { email: 'phase1-qa@example.invalid' } })) throw new Error('QA fixtures already exist; clean them up first.');
  const sample = await db.bike.findFirst({ where: { photos: { some: { kind: 'main' } } }, include: { photos: { where: { kind: 'main' }, take: 6 } } });
  const userId = randomUUID();
  const password = randomUUID() + 'Aa1!';
  await db.user.create({ data: { id: userId, email: 'phase1-qa@example.invalid', name: 'Phase One QA', role: 'customer', emailVerified: true,
    accounts: { create: { id: randomUUID(), accountId: userId, providerId: 'credential', password: await hashPassword(password) } } } });
  const customer = await db.customer.create({ data: { userId, firstName: 'Phase One', lastName: 'QA', email: 'phase1-qa@example.invalid', phone: '07000000000', postcode: 'LS1 1AA' } });
  const shared = { make: sample?.make ?? 'Honda', model: sample?.model ?? 'CB125F', year: 2023, mileage: 1250, engineCc: 125, style: 'naked' as const, condition: 'used' as const, price: 249900, status: 'available' as const, visible: true, description: 'Local QA fixture for Phase 1 verification.', registration: 'QA23 P01', photos: { create: sample?.photos.map((p, i) => ({ url: p.url, kind: 'main' as const, sortOrder: i })) ?? [] } };
  const bike = await db.bike.create({ data: { ...shared, slug: 'phase1-qa-costed', publishedAt: new Date('2026-12-01'),
    acquisition: { create: { source: 'trade', purchasePrice: 120025, purchasedAt: new Date('2026-11-01'), sellerName: 'QA Supplier', vatType: 'margin' } },
    costs: { create: { category: 'parts', amount: 6025, note: 'QA original cost', incurredAt: new Date('2026-12-01') } } } });
  const blank = await db.bike.create({ data: { ...shared, slug: 'phase1-qa-unknown', registration: 'QA23 P02', status: 'draft', visible: false } });
  const lead = await db.lead.create({ data: { customerId: customer.id, bikeId: bike.id, type: 'viewing', stage: 'new', message: 'Could I view this bike on Saturday morning?', data: { 'Preferred date': '2026-12-12', 'Preferred time': '10:30', 'Best way to reply': 'Email' }, followUpAt: new Date('2026-12-01') } });
  const order = await db.order.create({ data: { customerId: customer.id, bikeId: bike.id, reference: 'QA-PHASE1', status: 'reserved', depositAmount: 9900, amountPaid: 9900, balanceDue: 240000 } });
  const result = { userId, customerId: customer.id, bikeId: bike.id, blankBikeId: blank.id, leadId: lead.id, orderId: order.id, password, email: 'phase1-qa@example.invalid' };
  writeFileSync(statePath, JSON.stringify(result), { mode: 0o600 });
  console.log(JSON.stringify({ fixture: 'created', bikeId: bike.id, leadId: lead.id }));
}
main().finally(() => db.$disconnect());
