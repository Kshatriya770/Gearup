import Link from 'next/link';
import { requireStaff } from '@/server/auth';
import { db } from '@/server/db';
import { recordDate } from '@/lib/stock-records';

const actions: Record<string, string> = {
  'bike.create': 'Added to stock', 'bike.update': 'Bike details updated', 'bike.acquisition': 'Purchase recorded',
  'bike.cost_add': 'Cost added', 'bike.cost_update': 'Cost corrected', 'bike.cost_delete': 'Cost removed',
  'bike.sold': 'Sale recorded', 'bike.archive': 'Archived', 'bike.unarchive': 'Restored as draft',
  'bike.photos_add': 'Photos added', 'bike.photo_delete': 'Photo removed', 'bike.video_set': 'Video updated',
  'bike.video_remove': 'Video removed', 'bike.cutout_set': 'Cut-out updated', 'bike.cutout_remove': 'Cut-out removed',
};
export async function RecordActivity({ bikeId }: { bikeId?: string }) {
  await requireStaff();
  const logs = await db.auditLog.findMany({ where: { entity: 'bike', ...(bikeId ? { entityId: bikeId } : {}), action: { in: Object.keys(actions) } },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 12, select: { id: true, action: true, entityId: true, createdAt: true, user: { select: { name: true } } } });
  const bikes = bikeId ? [] : await db.bike.findMany({ where: { id: { in: [...new Set(logs.map(log => log.entityId))] } }, select: { id: true, registration: true, make: true, model: true } });
  if (!logs.length) return <p className="adm-muted">No stock activity has been recorded here yet.</p>;
  return <ol className="dms-activity">{logs.map(log => {
    const bike = bikes.find(row => row.id === log.entityId);
    return <li key={log.id}><span className="dms-activity-dot" aria-hidden="true" /><div><b>{actions[log.action]}</b>
      {bike && <Link className="adm-link dms-activity-bike" href={'/admin/stock/' + bike.id}>{bike.registration || [bike.make, bike.model].join(' ')}</Link>}
      <small>{log.user?.name ?? 'System'} · {recordDate(log.createdAt)} at {log.createdAt.toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' })}</small></div></li>;
  })}</ol>;
}
