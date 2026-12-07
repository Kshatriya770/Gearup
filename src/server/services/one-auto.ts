import 'server-only';
import { normaliseReg } from '@/lib/one-auto';

/**
 * One Auto API client. Calls the free sandbox (dummy data) unless ONE_AUTO_LIVE=on, so nothing
 * spends Rahim's credit until we switch it on deliberately.
 */
export const oneAutoConfigured = () => Boolean(process.env.ONE_AUTO_API_KEY?.trim());
export const oneAutoLive = () => process.env.ONE_AUTO_LIVE === 'on';

export class OneAutoError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function call(path: string, params: Record<string, string | undefined>) {
  const key = process.env.ONE_AUTO_API_KEY?.trim();
  if (!key) throw new OneAutoError('One Auto is not connected yet.', 501);
  const url = new URL(path, oneAutoLive() ? 'https://api.oneautoapi.com' : 'https://sandbox.oneautoapi.com');
  for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);

  let res: Response;
  try {
    res = await fetch(url, { headers: { 'x-api-key': key }, cache: 'no-store', signal: AbortSignal.timeout(20000) });
  } catch {
    throw new OneAutoError('One Auto could not be reached. Try again in a moment.', 502);
  }
  const body = (await res.json().catch(() => null)) as { success?: boolean; result?: unknown; error?: string } | null;
  if (res.status === 404) throw new OneAutoError('No vehicle found for that registration.', 404);
  if (res.status === 206) throw new OneAutoError('That registration is no longer in use (it may have moved to a private plate). Try the current registration.', 404);
  if (res.status === 401 || res.status === 403) throw new OneAutoError('One Auto rejected the API key or this service is not switched on in the One Auto account.', 502);
  if (res.status === 402 || res.status === 429) throw new OneAutoError('The One Auto account is out of credit or over its limit. Top up in One Auto and try again.', 502);
  if (!res.ok || !body?.success || !body.result) throw new OneAutoError('One Auto could not complete the lookup. Try again, or enter the details by hand.', 502);
  return body.result;
}

/** Vehicle and Model Details from VRM (20p per live call). */
export function lookupVehicle(registration: string) {
  return call('/ukvehicledata/vehicleandmodeldetailsfromvrm/v2', { vehicle_registration_mark: normaliseReg(registration) });
}

/** Experian AutoCheck history check (£2 per live call). */
export function runAutoCheck(registration: string, vin?: string | null) {
  return call('/experian/autocheck/v3', { vehicle_registration_mark: normaliseReg(registration), vehicle_identification_number: vin?.trim() || undefined });
}
