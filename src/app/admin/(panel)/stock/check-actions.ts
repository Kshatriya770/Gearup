'use server';

import { revalidatePath, updateTag } from 'next/cache';
import type { Prisma } from '@/generated/prisma/client';
import { requireStaff } from '@/server/auth';
import { db } from '@/server/db';
import { BIKES_TAG } from '@/server/services/bikes';
import { isValidReg, reportFromAutoCheck } from '@/lib/one-auto';
import { OneAutoError, oneAutoLive, runAutoCheck } from '@/server/services/one-auto';

export type CheckResult = { ok: true; checkId: string; clear: boolean; test: boolean } | { ok: false; error: string } | null;

/**
 * Run an Experian AutoCheck on a bike (£2 of One Auto credit when live) and keep the full result on the bike's record.
 * A clear live check also fills the bike's "HPI / history check" date and reference.
 */
export async function runHistoryCheck(bikeId: string): Promise<CheckResult> {
  const user = await requireStaff();
  const bike = await db.bike.findUnique({ where: { id: bikeId }, select: { id: true, registration: true, vin: true } });
  if (!bike) return { ok: false, error: 'Bike not found.' };
  if (!bike.registration || !isValidReg(bike.registration)) return { ok: false, error: 'Add the registration and save the bike before running a history check.' };

  let result: unknown;
  try {
    result = await runAutoCheck(bike.registration, bike.vin);
  } catch (error) {
    return { ok: false, error: error instanceof OneAutoError ? error.message : 'The history check could not connect. Try again in a moment.' };
  }

  const live = oneAutoLive();
  const report = reportFromAutoCheck(result, { registration: bike.registration, vin: bike.vin });
  const check = await db.vehicleCheck.create({
    data: { bikeId: bike.id, registration: bike.registration, vin: bike.vin, live, clear: report.clear, result: result as Prisma.InputJsonValue, createdById: user.id },
  });

  if (live && report.clear) {
    await db.bike.update({ where: { id: bike.id }, data: { hpiClearAt: check.createdAt, hpiReference: `Experian AutoCheck via One Auto, GearUp report ${check.id}` } });
    updateTag(BIKES_TAG);
  }
  await db.auditLog.create({ data: { userId: user.id, action: 'bike.history_check', entity: 'bike', entityId: bike.id, changes: { checkId: check.id, clear: report.clear, live } } });
  revalidatePath(`/admin/stock/${bike.id}`);
  return { ok: true, checkId: check.id, clear: report.clear, test: !live };
}
