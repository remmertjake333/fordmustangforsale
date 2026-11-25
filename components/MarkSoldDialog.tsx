'use client';

import { FormEvent, useEffect, useState } from 'react';

export default function MarkSoldDialog({
  listingId,
  label,
  mode = 'seller',
  initialPrice = '',
}: {
  listingId: string;
  label?: string;
  mode?: 'seller' | 'admin';
  initialPrice?: string;
}) {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(initialPrice);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const editing = mode === 'admin' && Boolean(initialPrice);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/listings/sold', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId, soldPrice: price }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Unable to mark this listing sold.');
      setBusy(false);
      return;
    }
    window.location.reload();
  }

  return (
    <>
      <button className={editing ? 'btn secondary' : 'btn secondary'} type="button" disabled={busy} onClick={() => { setError(''); setOpen(true); }}>
        {editing ? 'EDIT SALE PRICE' : 'MARK SOLD'}
      </button>
      {open && (
        <div className="modal-back" onClick={() => setOpen(false)}>
          <form className="modal stack" role="dialog" aria-modal="true" aria-labelledby="mark-sold-title" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
            <div className="sectionhead">
              <h2 id="mark-sold-title">{editing ? 'EDIT ' : 'MARK '}<span className="lime">{editing ? 'SALE PRICE' : 'AS SOLD'}</span></h2>
              <button className="btn secondary" type="button" onClick={() => setOpen(false)}>Close</button>
            </div>
            {label && <p className="muted">{label}</p>}
            <p>The sale price is always shown publicly on the listing and on the Sold page.</p>
            {!editing && <p className="muted">This ends the $29/month subscription for this listing immediately. The listing stays up as sold.</p>}
            <label>Sale price
              <input className="input" name="soldPrice" inputMode="decimal" required value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Enter the sale price" />
            </label>
            {error && <div className="error">{error}</div>}
            <button className="btn primary" disabled={busy}>{busy ? 'SAVING…' : editing ? 'SAVE SALE PRICE' : 'CONFIRM SALE'}</button>
          </form>
        </div>
      )}
    </>
  );
}
