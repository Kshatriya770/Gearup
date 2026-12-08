'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useActionState, useEffect, useState, type FormEvent } from 'react';
import { addCost, deleteBike, markSold, saveAcquisition, setArchived, type FormResult } from '@/app/admin/(panel)/stock/bike-actions';

import { CostRow, type CostRecord } from './CostRow';

const gbp = (pence: number) => `£${(pence / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Submit a server action without React resetting the form; refresh the page on success. */
function useSubmit(action: (d: FormData) => void, state: FormResult, resetOnOk = false) {
  const router = useRouter();
  const [form, setForm] = useState<HTMLFormElement | null>(null);
  useEffect(() => {
    if (state?.ok) {
      if (resetOnOk) form?.reset();
      router.refresh();
    }
  }, [state, form, resetOnOk, router]);
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setForm(e.currentTarget);
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
}

function Msg({ state }: { state: FormResult }) {
  if (!state) return null;
  return <span className={state.ok ? 'adm-ok' : 'adm-err'}>{state.ok ? state.message : state.error}</span>;
}

export type MoneyProps = {
  bikeId: string;
  pricePence: number;
  status: string;
  acquisition: { source: string; purchasePrice: number; purchasedAt: string; sellerName: string | null; vatType: string; notes: string | null } | null;
  costs: CostRecord[];
  sold: { soldPrice: number | null; soldAt: string | null; buyer: string | null };
};

export function BikeMoneyPanels({ bikeId, pricePence, status, acquisition, costs, sold }: MoneyProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [acqState, acqAction, acqPending] = useActionState<FormResult, FormData>(saveAcquisition, null);
  const [costState, costAction, costPending] = useActionState<FormResult, FormData>(addCost, null);
  const [soldState, soldAction, soldPending] = useActionState<FormResult, FormData>(markSold, null);
  const submitAcq = useSubmit(acqAction, acqState);
  const submitCost = useSubmit(costAction, costState, true);
  const submitSold = useSubmit(soldAction, soldState);

  const totalCosts = costs.reduce((s, c) => s + c.amount, 0);
  const purchase = acquisition?.purchasePrice ?? 0;
  const sale = status === 'sold' ? sold.soldPrice : pricePence;
  const margin = sale == null || !acquisition ? null : sale - purchase - totalCosts;

  return (
    <>
      <section className="adm-card adm-sec">
        <div className="adm-sec-head">
          <div>
            <h2>Purchase & costs</h2>
            <p className="adm-muted">Purchase amounts and additional costs recorded for this bike.</p>
          </div>
          <div className="adm-margin">
            <small>{status === 'sold' ? 'Sale margin before VAT' : 'Asking margin before VAT'}</small>
            <b className={margin != null && margin < 0 ? 'neg' : ''}>{margin == null ? 'Not recorded' : gbp(margin)}</b>
            <small>
              {sale == null ? 'Sale price not recorded' : gbp(sale)} − {acquisition ? gbp(purchase) : 'purchase not recorded'} − {gbp(totalCosts)} costs. VAT is not calculated.
            </small>
          </div>
        </div>

        <form onSubmit={submitAcq} className="adm-grid">
          <input type="hidden" name="bikeId" value={bikeId} />
          <label className="adm-field">
            <span>Bought from</span>
            <select name="source" defaultValue={acquisition?.source ?? 'trade'}>
              <option value="trade">Trade</option>
              <option value="private">Private seller</option>
              <option value="part_exchange">Part-exchange</option>
              <option value="auction">Auction</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="adm-field">
            <span>Purchase price (£)</span>
            <input name="purchasePricePounds" type="number" min="0" max="1000000" step="0.01" required defaultValue={acquisition ? acquisition.purchasePrice / 100 : ''} />
          </label>
          <label className="adm-field">
            <span>Date bought</span>
            <input name="purchasedAt" type="date" defaultValue={acquisition?.purchasedAt ?? ''} />
          </label>
          <label className="adm-field">
            <span>Seller name</span>
            <input name="sellerName" defaultValue={acquisition?.sellerName ?? ''} />
          </label>
          <label className="adm-field">
            <span>VAT</span>
            <select name="vatType" defaultValue={acquisition?.vatType ?? 'margin'}>
              <option value="margin">Margin scheme</option>
              <option value="qualifying">VAT qualifying</option>
            </select>
          </label>
          <label className="adm-field">
            <span>Notes</span>
            <input name="notes" defaultValue={acquisition?.notes ?? ''} />
          </label>
          <div className="adm-formfoot wide">
            <Msg state={acqState} />
            <button className="adm-btn adm-btn-sm" disabled={acqPending}>
              {acqPending ? 'Saving…' : 'Save purchase'}
            </button>
          </div>
        </form>

        <h3 className="adm-h3">Additional costs ({costs.length})</h3>
        {costs.length > 0 && (
          <div className="adm-table-wrap"><table className="adm-table adm-mini">
            <thead><tr><th>Date</th><th>Category</th><th>Note</th><th className="adm-num">Amount</th><th>Actions</th></tr></thead>
            <tbody>{costs.map(cost => <CostRow key={cost.id} bikeId={bikeId} cost={cost} />)}</tbody>
            <tfoot><tr><th colSpan={3}>Total additional costs</th><td className="adm-num">{gbp(totalCosts)}</td><td /></tr></tfoot>
          </table></div>
        )}
        <form onSubmit={submitCost} className="adm-inline adm-costform">
          <input type="hidden" name="bikeId" value={bikeId} />
          <select name="category" defaultValue="parts" aria-label="Cost type">
            <option value="parts">Parts</option>
            <option value="labour">Labour</option>
            <option value="mot">MOT</option>
            <option value="valet">Valet</option>
            <option value="transport">Transport</option>
            <option value="other">Other</option>
          </select>
          <input name="amountPounds" type="number" step="0.01" min="0.01" required placeholder="£" aria-label="Amount" />
          <input name="incurredAt" type="date" aria-label="Date incurred" />
          <input name="note" placeholder="Note (e.g. rear tyre)" aria-label="Note" />
          <button className="adm-btn adm-btn-sm" disabled={costPending}>
            Add cost
          </button>
          <Msg state={costState} />
        </form>
      </section>

      <section className="adm-card adm-sec">
        <h2>Sale</h2>
        {status === 'sold' ? (
          <p>
            {sold.soldPrice == null ? 'Sale price not recorded' : <>Sold for <b>{gbp(sold.soldPrice)}</b></>}
            {sold.soldAt && <> on {sold.soldAt}</>}
            {sold.buyer && <> to {sold.buyer}</>}. Not shown on the website.
          </p>
        ) : (
          <form onSubmit={submitSold} className="adm-grid">
            <input type="hidden" name="bikeId" value={bikeId} />
            <label className="adm-field">
              <span>Sold price (£)</span>
              <input name="soldPricePounds" type="number" min="0" max="1000000" step="0.01" required defaultValue={pricePence / 100} />
            </label>
            <label className="adm-field">
              <span>Date sold</span>
              <input name="soldAt" type="date" />
            </label>
            <label className="adm-field">
              <span>Buyer name</span>
              <input name="buyerName" />
            </label>
            <label className="adm-field">
              <span>Buyer email</span>
              <input name="buyerEmail" type="email" />
            </label>
            <label className="adm-field">
              <span>Buyer phone</span>
              <input name="buyerPhone" />
            </label>
            <div className="adm-formfoot wide">
              <Msg state={soldState} />
              <button className="adm-btn adm-btn-sm" disabled={soldPending}>
                {soldPending ? 'Saving…' : 'Mark as sold'}
              </button>
            </div>
          </form>
        )}
        <div className="adm-danger">
          <button
            type="button"
            className="adm-link-btn dark"
            onClick={() =>
              startTransition(async () => {
                await setArchived(bikeId, status !== 'archived');
                router.refresh();
              })
            }
          >
            {status === 'archived' ? 'Restore from archive (as draft)' : 'Archive this bike (hide from stock list and website)'}
          </button>
          <button
            type="button"
            className="adm-link-btn dark"
            disabled={deleting}
            onClick={() => {
              if (!window.confirm('Delete this bike permanently?\n\nIts photos, costs, history checks and notes are deleted too. This cannot be undone.\n\nTo just hide it, use Archive instead.')) return;
              setDeleting(true);
              startTransition(async () => {
                const result = await deleteBike(bikeId);
                // on success the action redirects to the stock list
                if (result && !result.ok) setDeleteError(result.error);
                setDeleting(false);
              });
            }}
          >
            {deleting ? 'Deleting…' : 'Delete permanently'}
          </button>
          {deleteError && <p className="adm-err" role="status">{deleteError}</p>}
        </div>
      </section>
    </>
  );
}
