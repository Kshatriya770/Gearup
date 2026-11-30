/** Hide unchanged design samples; never delete products, variants or order history.
 * Dry run: node --import tsx scripts/hide-sample-products.ts
 * Apply: ... --apply. Pass DATABASE_URL explicitly for production.
 */
import { config } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { sampleProducts } from '../prisma/seed-data/products';
config({ path: '.env.local', quiet: true });
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const apply = process.argv.includes('--apply');
async function main() {
try {
  await db.$transaction(async tx => {
    const matched: string[] = [];
    for (const sample of sampleProducts) {
      const p = await tx.product.findUnique({ where: { slug: sample.slug }, include: { variants: true } });
      if (!p?.active) continue;
      const sizes = sample.sizes ?? ['Standard'];
      const unchanged = p.name === sample.name && p.brand === sample.brand && p.images.length === 1 && p.images[0] === sample.image && p.meta === sample.meta && p.rating === sample.rating && p.reviewCount === sample.reviewCount && p.variants.length === sizes.length && p.variants.every(v => sizes.includes(v.name) && v.price === Math.round(sample.price * 100) && v.wasPrice === (sample.wasPrice ? Math.round(sample.wasPrice * 100) : null) && v.stockQty === sample.stock);
      if (!unchanged) { console.log('Skipped edited product:', p.slug); continue; }
      matched.push(p.slug);
      if (apply) await tx.product.update({ where: { id: p.id, updatedAt: p.updatedAt }, data: { active: false } });
    }
    console.log(JSON.stringify({ apply, hidden: matched.length, slugs: matched, reversible: 'Staff can confirm each product then enable Show in the shop.' }, null, 2));
  }, { timeout: 60000 });
} finally { await db.$disconnect(); }

}
main().catch(e => { console.error(e.code ?? "Could not update sample products."); process.exitCode = 1; });
