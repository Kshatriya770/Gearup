import type { Metadata } from 'next';
import Link from 'next/link';
import { db } from '@/server/db';
import { requireStaff } from '@/server/auth';
import { leadStages } from '@/lib/crm';
import { recordDate } from '@/lib/stock-records';
import { viewingPreferences } from '@/lib/viewing-requests';
export const metadata: Metadata = { title: 'Viewing requests' };
export default async function ViewingRequestsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireStaff();
  const { view = 'open' } = await searchParams;
  const selected = ['open', 'closed', 'all'].includes(view) ? view : 'open';
  const requests = await db.lead.findMany({ where: { type: 'viewing', ...(selected === 'open' ? { stage: { notIn: ['won' as const, 'lost' as const] } } : selected === 'closed' ? { stage: { in: ['won' as const, 'lost' as const] } } : {}) },
    orderBy: { createdAt: 'desc' }, take: 200, include: { customer: { select: { id: true, firstName: true, lastName: true, phone: true, email: true } }, bike: { select: { id: true, make: true, model: true, registration: true } } } });
  return <>
    <header className="adm-head"><div><p className="dms-eyebrow">Customers & enquiries</p><h1>Viewing requests</h1><p className="adm-muted">Requested dates and times are preferences. Confirm arrangements with the customer and record them in the enquiry.</p></div><Link className="adm-btn adm-btn-line" href="/admin/leads">All enquiries</Link></header>
    <nav className="adm-tabs" aria-label="Filter viewing requests">{[['open','Open'],['closed','Closed'],['all','All']].map(([key,label]) => <Link key={key} href={'/admin/viewings?view=' + key} className={selected === key ? 'on' : undefined} aria-current={selected === key ? 'page' : undefined}>{label}</Link>)}</nav>
    <p className="adm-muted">{requests.length} requests shown{requests.length === 200 ? ' · latest 200' : ''}</p>
    {requests.length ? <div className="dms-request-list">{requests.map(request => {
      const preferences = viewingPreferences(request.data);
      return <article className="adm-card adm-sec" key={request.id}>
        <div className="adm-sec-head"><div><Link className="adm-rowlink" href={'/admin/leads/' + request.id}><h2>{[request.customer.firstName,request.customer.lastName].filter(Boolean).join(' ')}</h2></Link><p className="adm-muted">Received {recordDate(request.createdAt)}</p></div><span className={'adm-stage st-' + request.stage}>{leadStages[request.stage]}</span></div>
        {request.bike && <p><Link className="adm-link" href={'/admin/stock/' + request.bike.id}>{request.bike.make} {request.bike.model}</Link>{' '}<span className="dms-plate">{request.bike.registration || 'No registration'}</span></p>}
        {preferences.length ? <dl className="dms-detail-list">{preferences.map(preference => <div key={preference.label}><dt>{preference.label}</dt><dd>{preference.value}</dd></div>)}</dl> : <p className="adm-muted">No structured date or time was supplied. Check the message for preferences.</p>}
        {request.message && <p className="dms-request-message">{request.message}</p>}
        <div className="adm-formfoot"><Link className="adm-link" href={'/admin/customers/' + request.customer.id}>Customer details</Link><Link className="adm-btn adm-btn-sm" href={'/admin/leads/' + request.id}>Open enquiry →</Link></div>
      </article>;
    })}</div> : <div className="adm-empty"><h2>No viewing requests here</h2><p>Customer viewing requests will appear here when submitted through the website.</p></div>}
  </>;
}
