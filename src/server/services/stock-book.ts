import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import { stockBookFilters, type StockBookRow, type StockStatus } from '@/lib/stock-records';
import { db } from '@/server/db';
import { requireStaff } from '@/server/auth';

/** Page and CSV share filtering, ordering and integer-pence totals. */
export async function getStockBook(input: Record<string, string | undefined>) {
  await requireStaff();
  const filters = stockBookFilters(input);
  const dateWhere: Prisma.DateTimeFilter = {
    ...(filters.from ? { gte: new Date(filters.from + 'T00:00:00Z') } : {}),
    ...(filters.to ? { lt: new Date(new Date(filters.to + 'T00:00:00Z').getTime() + 86400000) } : {}),
  };
  const where: Prisma.BikeWhereInput = {
    status: filters.status ? filters.status as StockStatus : { not: 'archived' },
    ...(filters.from || filters.to ? { acquisition: { is: { purchasedAt: dateWhere } } } : {}),
    ...(filters.q ? { OR: [
      { registration: { contains: filters.q.replace(/\s/g, ''), mode: 'insensitive' } },
      { registration: { contains: filters.q, mode: 'insensitive' } },
      { make: { contains: filters.q, mode: 'insensitive' } }, { model: { contains: filters.q, mode: 'insensitive' } },
      { id: { contains: filters.q, mode: 'insensitive' } },
      { acquisition: { is: { sellerName: { contains: filters.q, mode: 'insensitive' } } } },
    ] } : {}),
  };
  const bikes = await db.bike.findMany({
    where, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    select: {
      id: true, registration: true, year: true, make: true, model: true, status: true, price: true, soldPrice: true, soldAt: true,
      acquisition: { select: { purchasedAt: true, sellerName: true, purchasePrice: true } }, costs: { select: { amount: true } },
    },
  });
  const rows: StockBookRow[] = bikes.map(bike => {
    const costs = bike.costs.reduce((sum, cost) => sum + cost.amount, 0);
    const purchase = bike.acquisition?.purchasePrice ?? null;
    return { id: bike.id, registration: bike.registration, name: [bike.year, bike.make, bike.model].join(' '), status: bike.status,
      price: bike.price, soldPrice: bike.soldPrice, soldAt: bike.soldAt, purchasedAt: bike.acquisition?.purchasedAt ?? null,
      seller: bike.acquisition?.sellerName ?? null, purchase, costs, totalCost: purchase == null ? null : purchase + costs };
  });
  return { filters, rows };
}
