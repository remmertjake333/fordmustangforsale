'use client';

import { useState } from 'react';

export default function InquiryForm({ listingId, sellerId }: { listingId: string; sellerId: string }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        listing_id: listingId,
        seller_id: sellerId,
        name: form.get('name'),
        email: form.get('email'),
        phone: form.get('phone'),
        message: form.get('message'),
        company_website: form.get('company_website'),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Could not send that inquiry.');
      setBusy(false);
      return;
    }
    setSent(true);
    setBusy(false);
  }

  if (sent) return <div className="success">Inquiry sent. The seller can respond from their dashboard.</div>;
  if (!open) return <button className="btn primary" style={{ width: '100%' }} type="button" onClick={() => setOpen(true)}>Contact seller</button>;

  return (
    <form className="inquiry" onSubmit={submit}>
      <label className="hp">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
      <input className="input" name="name" required placeholder="Your name" />
      <input className="input" name="email" type="email" required placeholder="Email" />
      <input className="input" name="phone" placeholder="Phone (optional)" />
      <textarea className="input textarea" name="message" required defaultValue="Hi, is this Mustang still available?" />
      {error && <div className="error">{error}</div>}
      <button className="btn primary" disabled={busy}>{busy ? 'SENDING…' : 'SEND INQUIRY'}</button>
    </form>
  );
}
