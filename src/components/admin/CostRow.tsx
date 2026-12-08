'use client';
import { Fragment, startTransition, useActionState, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { deleteCost, updateCost, type FormResult } from '@/app/admin/(panel)/stock/bike-actions';
import { money } from '@/lib/orders';
export type CostRecord = { id: string; category: string; amount: number; note: string | null; incurredAt: string; versionDate: string };
export function CostRow({ bikeId, cost }: { bikeId: string; cost: CostRecord }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState('');
  const [state, action, pending] = useActionState<FormResult, FormData>(updateCost, null);
  useEffect(() => { if (state?.ok) { router.refresh(); } }, [state, router]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }
  return <Fragment>
    <tr><td>{cost.incurredAt}</td><td className="adm-cap">{cost.category}</td><td>{cost.note || '—'}</td><td className="adm-num">{money(cost.amount)}</td>
      <td><div className="adm-inline"><button type="button" className="adm-link-btn dark" aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? 'Close' : 'Edit'}</button>
        <button type="button" className="adm-link-btn dark" disabled={removing || pending} onClick={() => {
          if (!window.confirm('Remove this recorded cost?')) return;
          setRemoving(true); setError('');
          startTransition(async () => { try { await deleteCost(cost.id); router.refresh(); } catch { setError('The cost could not be removed. Try again.'); } finally { setRemoving(false); } });
        }}>{removing ? 'Removing…' : 'Remove'}</button></div></td>
    </tr>
    {(editing || error) && <tr className="dms-cost-edit"><td colSpan={5}>
      {error && <p className="adm-err" role="alert">{error}</p>}
      {editing && <form onSubmit={submit} className="adm-grid">
        <input type="hidden" name="id" value={cost.id} /><input type="hidden" name="bikeId" value={bikeId} />
        <input type="hidden" name="previous" value={JSON.stringify({ amount: cost.amount, category: cost.category, note: cost.note, incurredAt: cost.versionDate })} />
        <label className="adm-field"><span>Category</span><select name="category" defaultValue={cost.category}>{['parts','labour','mot','valet','transport','other'].map(value => <option key={value} value={value}>{value === 'mot' ? 'MOT' : value}</option>)}</select></label>
        <label className="adm-field"><span>Amount (£)</span><input name="amountPounds" type="number" step="0.01" min="0.01" max="100000" required defaultValue={cost.amount / 100} /></label>
        <label className="adm-field"><span>Date incurred</span><input name="incurredAt" type="date" required defaultValue={cost.incurredAt} /></label>
        <label className="adm-field"><span>Note</span><input name="note" defaultValue={cost.note ?? ''} /></label>
        <div className="adm-formfoot wide">{state && <span role="status" className={state.ok ? 'adm-ok' : 'adm-err'}>{state.ok ? state.message : state.error}</span>}<button className="adm-btn adm-btn-sm" disabled={pending}>{pending ? 'Saving…' : 'Save cost'}</button></div>
      </form>}
    </td></tr>}
  </Fragment>;
}
