import { getUser, STAFF_ROLES } from '@/server/auth';
import { getStockBook } from '@/server/services/stock-book';
import { stockBookCsv } from '@/lib/stock-records';

export async function GET(request: Request) {
  const user = await getUser();
  if (!user || !STAFF_ROLES.includes(user.role)) return Response.json({ error: 'Staff access required.' }, { status: user ? 403 : 401, headers: { 'Cache-Control': 'private, no-store' } });
  const { rows } = await getStockBook(Object.fromEntries(new URL(request.url).searchParams));
  return new Response(stockBookCsv(rows), { headers: {
    'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="gearup-stock-book.csv"',
    'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  } });
}
