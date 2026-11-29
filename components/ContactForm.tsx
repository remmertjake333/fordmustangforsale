'use client';

import { FormEvent, useState } from 'react';

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.get('name'),
        email: form.get('email'),
        topic: form.get('topic'),
        message: form.get('message'),
        company_website: form.get('company_website'),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Could not send your message.');
      setBusy(false);
      return;
    }
    setSent(true);
    setBusy(false);
  }

  if (sent) return <div className="success">Message received. We will reply if a response is needed.</div>;

  return (
    <form className="stack" onSubmit={submit}>
      <label className="hp">Website<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
      <label>Name<input className="input" name="name" required maxLength={100} /></label>
      <label>Email<input className="input" name="email" type="email" required maxLength={200} /></label>
      <label>Topic
        <select className="input" name="topic" defaultValue="Listing">
          <option>Listing</option>
          <option>Account</option>
          <option>Billing</option>
          <option>Report a problem</option>
        </select>
      </label>
      <label>Message<textarea className="input textarea" name="message" required maxLength={3000} rows={6} /></label>
      {error && <div className="error">{error}</div>}
      <button className="btn primary" disabled={busy}>{busy ? 'SENDING…' : 'SEND MESSAGE'}</button>
    </form>
  );
}
