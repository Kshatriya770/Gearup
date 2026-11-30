import { Pool } from 'pg';

export const dynamic = 'force-dynamic';
let pool: Pool | undefined;
/** Generic availability signal for the uptime check; no configuration or customer data. */
export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    if (!process.env.DATABASE_URL) return Response.json({ ok: false, service: 'gearup' }, { status: 503, headers });
    if (!pool) {
      pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 3000, query_timeout: 3000, idleTimeoutMillis: 10000 });
      pool.on('error', () => console.error('gearup_health_connection_error'));
    }
    await pool.query('SELECT 1');
    return Response.json({ ok: true, service: 'gearup' }, { headers });
  } catch {
    return Response.json({ ok: false, service: 'gearup' }, { status: 503, headers });
  }
}
