'use client';

import { FormEvent, useState } from 'react';

const REASONS = [
  ['misleading', 'Misleading or inaccurate'],
  ['spam', 'Spam or duplicate'],
  ['stolen', 'Suspected stolen vehicle'],
  ['prohibited', 'Prohibited content'],
  ['other', 'Something else'],
] as const;

export default function ReportListingButton({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        listing_id: listingId,
        reason: form.get('reason'),
        details: form.get('details'),
        company_website: form.get('company_website'),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Could not send the report.');
      setBusy(false);
      return;
    }
    setSent(true);
    setBusy(false);
  }

  if (sent) return <p className="success">Report sent. An admin will review it.</p>;
  if (!open) return <button className="btn secondary" type="button" onClick={() => setOpen(true)}>Report listing</button>;

  return (
    <form className="stack" onSubmit={submit}>
      <label className="hp">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
      <label>Reason
        <select className="input" name="reason" required defaultValue="misleading">
          {REASONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>Details
        <textarea className="input textarea" name="details" rows={4} placeholder="What should an admin look at?" />
      </label>
      {error && <div className="error">{error}</div>}
      <button className="btn primary" disabled={busy}>{busy ? 'SENDING…' : 'SEND REPORT'}</button>
    </form>
  );
}
