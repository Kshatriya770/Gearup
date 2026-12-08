import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import type { InsightInput } from '@/lib/bike-insights';

/** The fields the stock list, bike record and dashboard need to work out warnings, progress and margin. */
export const insightSelect = {
  status: true,
  visible: true,
  registration: true,
  description: true,
  price: true,
  soldPrice: true,
  motExpiry: true,
  hpiClearAt: true,
  createdAt: true,
  soldAt: true,
  acquisition: { select: { purchasePrice: true, purchasedAt: true } },
  costs: { select: { amount: true } },
  checks: { orderBy: { createdAt: 'desc' }, take: 1, select: { clear: true, live: true } },
  _count: { select: { photos: { where: { kind: 'main' } } } },
} satisfies Prisma.BikeSelect;

type InsightRow = Prisma.BikeGetPayload<{ select: typeof insightSelect }>;

export function toInsight(row: InsightRow): InsightInput {
  return {
    status: row.status,
    visible: row.visible,
    registration: row.registration,
    mainPhotos: row._count.photos,
    description: row.description,
    price: row.price,
    purchasePrice: row.acquisition?.purchasePrice ?? null,
    costs: row.costs.reduce((sum, c) => sum + c.amount, 0),
    soldPrice: row.soldPrice,
    motExpiry: row.motExpiry,
    lastCheck: row.checks[0] ?? null,
    hpiClearAt: row.hpiClearAt,
    createdAt: row.createdAt,
    purchasedAt: row.acquisition?.purchasedAt,
    soldAt: row.soldAt,
  };
}
