import { NextResponse } from 'next/server';
import { getUser, STAFF_ROLES } from '@/server/auth';
import { isValidReg, normaliseReg, vehicleFromOneAuto } from '@/lib/one-auto';
import { vehicleLookupFields } from '@/lib/vehicle-lookup';
import { lookupVehicle, OneAutoError, oneAutoConfigured, oneAutoLive } from '@/server/services/one-auto';

/**
 * Registration lookup for the add-bike form.
 * One Auto API (make, model, variant, year, engine, colour, fuel, gearbox, VIN and spec) when connected,
 * otherwise the DVLA Vehicle Enquiry Service (registered details only) when DVLA_API_KEY is set.
 */
export async function GET(request: Request) {
  const user = await getUser();
  if (!user || !STAFF_ROLES.includes(user.role)) return NextResponse.json({ error: 'Not allowed' }, { status: 401 });

  const reg = normaliseReg(new URL(request.url).searchParams.get('reg') ?? '');
  if (!isValidReg(reg)) return NextResponse.json({ error: 'Enter a valid UK registration.' }, { status: 400 });
  const headers = { 'Cache-Control': 'no-store' };

  if (oneAutoConfigured()) {
    try {
      const vehicle = vehicleFromOneAuto(await lookupVehicle(reg));
      if (!vehicle.make) return NextResponse.json({ error: 'No vehicle found for that registration.' }, { status: 404 });
      return NextResponse.json({ source: 'oneauto', test: !oneAutoLive(), ...vehicle, registration: vehicle.registration ?? reg }, { headers });
    } catch (error) {
      const e = error instanceof OneAutoError ? error : new OneAutoError('The registration lookup could not connect. Try again, or enter the details manually.', 502);
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
  }

  const key = process.env.DVLA_API_KEY?.trim();
  if (!key) return NextResponse.json({ manual: true, error: 'Reg lookup is not switched on yet. Fill the details in by hand.' }, { status: 501 });
  try {
    const res = await fetch('https://driver-vehicle-licensing.api.gov.uk/vehicle-enquiry/v1/vehicles', {
      method: 'POST',
      headers: { 'x-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ registrationNumber: reg }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404) return NextResponse.json({ error: 'No vehicle found for that registration.' }, { status: 404 });
    if (!res.ok) return NextResponse.json({ error: 'The DVLA lookup is unavailable right now. Fill the details in by hand.' }, { status: 502 });
    const v = await res.json();
    if (!v || typeof v !== 'object' || typeof v.make !== 'string') throw new Error('Invalid vehicle response');
    return NextResponse.json({ source: 'dvla', registration: reg, ...vehicleLookupFields(v), spec: [] }, { headers });
  } catch {
    return NextResponse.json({ error: 'The registration lookup could not connect. Try again, or enter the details manually.' }, { status: 502 });
  }
}
