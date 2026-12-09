import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isValidReg, normaliseReg, vehicleFromOneAuto } from '@/lib/one-auto';
import { lookupVehicle, OneAutoError, oneAutoConfigured, oneAutoLive } from '@/server/services/one-auto';

/**
 * Public registration lookup for the part-exchange valuation form (Rahim, 9 Dec): fills make, model,
 * year, engine size and colour so the customer only checks them. Each live One Auto call is charged,
 * so lookups are limited per visitor and repeat regs are answered from memory.
 * Customers can always fill the details in by hand.
 */
const WINDOW_MS = 10 * 60_000;
const PER_VISITOR = 6;
const hits = new Map<string, number[]>();
const cache = new Map<string, { at: number; body: Record<string, unknown> }>();

function allowed(visitor: string) {
  const now = Date.now();
  const recent = (hits.get(visitor) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_VISITOR) return false;
  recent.push(now);
  hits.set(visitor, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  const reg = normaliseReg(new URL(request.url).searchParams.get('reg') ?? '');
  if (!isValidReg(reg)) return NextResponse.json({ error: 'Enter a valid UK registration.' }, { status: 400, headers });
  if (!oneAutoConfigured()) return NextResponse.json({ manual: true, error: 'Fill in your bike’s details below.' }, { status: 501, headers });

  const cached = cache.get(reg);
  if (cached && Date.now() - cached.at < 24 * 60 * 60_000) return NextResponse.json(cached.body, { headers });

  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? 'unknown';
  const visitor = createHash('sha256').update(`${process.env.BETTER_AUTH_SECRET}:${ip}`).digest('hex');
  if (!allowed(visitor)) return NextResponse.json({ manual: true, error: 'Too many lookups. Fill in your bike’s details below.' }, { status: 429, headers });

  try {
    const v = vehicleFromOneAuto(await lookupVehicle(reg));
    if (!v.make) return NextResponse.json({ manual: true, error: 'We could not find that registration. Check it, or fill in the details below.' }, { status: 404, headers });
    const body = { registration: v.registration ?? reg, make: v.make, model: v.model, variant: v.variant, year: v.year, engineCc: v.engineCc, colour: v.colour, test: !oneAutoLive() };
    cache.set(reg, { at: Date.now(), body });
    if (cache.size > 2000) cache.clear();
    return NextResponse.json(body, { headers });
  } catch (error) {
    const status = error instanceof OneAutoError && error.status === 404 ? 404 : 502;
    return NextResponse.json({ manual: true, error: status === 404 ? 'We could not find that registration. Check it, or fill in the details below.' : 'The lookup is not available right now. Fill in your bike’s details below.' }, { status, headers });
  }
}
