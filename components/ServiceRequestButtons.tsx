'use client';

import { FormEvent, useEffect, useState } from 'react';
import type { ServiceType } from '@/lib/service-requests';

const WINDOWS = ['Morning (8am–12pm)', 'Afternoon (12pm–5pm)', 'Evening (5pm–8pm)', 'Flexible'];

export default function ServiceRequestButtons({
  listingId,
  listingLabel,
  contact,
}: {
  listingId: string;
  listingLabel: string;
  contact: { name: string; email: string; phone: string };
}) {
  const [type, setType] = useState<ServiceType | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!type) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setType(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [type]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!type) return;
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const res = await fetch('/api/service-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        listing_id: listingId,
        name: form.get('name'),
        email: form.get('email'),
        phone: form.get('phone'),
        notes: form.get('notes'),
        pickup: form.get('pickup'),
        dropoff: form.get('dropoff'),
        preferred_date: form.get('preferred_date'),
        preferred_window: form.get('preferred_window'),
        location: form.get('location'),
        fax_number: form.get('fax_number'),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Unable to send that request.');
      setBusy(false);
      return;
    }
    setSent(true);
    setBusy(false);
  }

  return (
    <>
      <button className="btn" style={{ width: '100%', marginTop: 10 }} type="button" onClick={() => { setSent(false); setError(''); setType('inspection'); }}>Arrange inspection</button>
      <button className="btn" style={{ width: '100%', marginTop: 10 }} type="button" onClick={() => { setSent(false); setError(''); setType('transport'); }}>Request transportation</button>
      {type && (
        <div className="modal-back" onClick={() => setType(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="service-request-title" onClick={(event) => event.stopPropagation()}>
            <div className="sectionhead">
              <h2 id="service-request-title">{type === 'transport' ? 'REQUEST ' : 'ARRANGE '}<span className="lime">{type === 'transport' ? 'TRANSPORTATION' : 'INSPECTION'}</span></h2>
              <button className="btn secondary" type="button" onClick={() => setType(null)}>Close</button>
            </div>
            <p className="muted">{listingLabel}</p>
            {sent ? (
              <div className="success">Thanks! Success Motors will contact you shortly.</div>
            ) : (
              <form className="stack" onSubmit={submit}>
                <label className="hp">Fax<input name="fax_number" tabIndex={-1} autoComplete="off" /></label>
                <label>Name<input className="input" name="name" required defaultValue={contact.name} /></label>
                <label>Phone<input className="input" name="phone" required defaultValue={contact.phone} /></label>
                <label>Email<input className="input" name="email" type="email" required defaultValue={contact.email} /></label>
                {type === 'transport' ? (
                  <>
                    <label>Pickup location<input className="input" name="pickup" required placeholder="City, address, or dealer" /></label>
                    <label>Drop-off location<input className="input" name="dropoff" required placeholder="Where the Excursion should be delivered" /></label>
                    <label>Preferred date<input className="input" name="preferred_date" type="date" required /></label>
                  </>
                ) : (
                  <>
                    <label>Preferred date<input className="input" name="preferred_date" type="date" required /></label>
                    <label>Time window
                      <select className="input" name="preferred_window" required defaultValue="">
                        <option value="">Select a window</option>
                        {WINDOWS.map((window) => <option key={window} value={window}>{window}</option>)}
                      </select>
                    </label>
                    <label>Inspection location / notes<textarea className="input textarea" name="location" required placeholder="Where the truck can be inspected, and anything the inspector should know." /></label>
                  </>
                )}
                <label>Notes<textarea className="input textarea" name="notes" placeholder="Anything else Success Motors should know." /></label>
                {error && <div className="error">{error}</div>}
                <button className="btn primary" disabled={busy}>{busy ? 'SENDING…' : 'SEND REQUEST'}</button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
