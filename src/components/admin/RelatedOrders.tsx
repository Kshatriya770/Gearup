import Link from 'next/link';
import type { Prisma } from '@/generated/prisma/client';
import { requireStaff } from '@/server/auth';
import { db } from '@/server/db';
import { money, orderStatus } from '@/lib/orders';
import { recordDate } from '@/lib/stock-records';

export async function RelatedOrders({ where }: { where: Prisma.OrderWhereInput }) {
  await requireStaff();
  const orders = await db.order.findMany({ where, orderBy: { createdAt: 'desc' }, take: 30,
    include: { customer: { select: { id: true, firstName: true, lastName: true } }, bike: { select: { id: true, make: true, model: true } } } });
  if (!orders.length) return <p className="adm-empty">No reservations or orders are linked to this record.</p>;
  return <div className="adm-card adm-table-wrap"><table className="adm-table">
    <caption className="sr-only">Latest 30 linked reservations and orders</caption>
    <thead><tr><th>Order</th><th>Customer / bike</th><th>Status</th><th className="adm-num">Paid</th><th>Date</th></tr></thead>
    <tbody>{orders.map(order => <tr key={order.id}>
      <td><Link className="adm-rowlink" href={'/admin/sales/' + order.id}>{order.reference}</Link></td>
      <td><Link className="adm-link" href={'/admin/customers/' + order.customer.id}>{[order.customer.firstName, order.customer.lastName].filter(Boolean).join(' ')}</Link>{order.bike && <small className="adm-sub"><Link href={'/admin/stock/' + order.bike.id}>{order.bike.make} {order.bike.model}</Link></small>}</td>
      <td><span className={'adm-stage os-' + order.status}>{orderStatus[order.status].label}</span></td><td className="adm-num">{money(order.amountPaid)}</td><td>{recordDate(order.createdAt)}</td>
    </tr>)}</tbody>
  </table></div>;
}
