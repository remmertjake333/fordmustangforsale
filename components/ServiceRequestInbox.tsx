'use client';

import { useState } from 'react';
import type { ServiceDetails } from '@/lib/service-requests';

export type InboxRequest = {
  id: string;
  type: 'transport' | 'inspection';
  listing_id: string;
  name: string;
  email: string;
  phone: string;
  details: ServiceDetails | null;
  status: 'new' | 'handled';
  created_at: string;
  listingLabel: string;
};

export default function ServiceRequestInbox({ requests }: { requests: InboxRequest[] }) {
  const [rows, setRows] = useState(requests);
  const [error, setError] = useState('');

  async function setStatus(id: string, status: 'new' | 'handled') {
    setError('');
    const res = await fetch('/api/admin/service-requests', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || 'Unable to update that request.');
      return;
    }
    setRows((current) => current.map((row) => row.id === id ? { ...row, status } : row));
  }

  if (!rows.length) return <p>No requests match this filter.</p>;

  return (
    <div>
      {error && <div className="error" style={{ marginBottom: 12 }}>{error}</div>}
      {rows.map((row) => {
        const details = row.details || {};
        return (
          <article className="inquiry" key={row.id}>
            <div className="sectionhead">
              <div>
                <strong>{row.type === 'transport' ? 'TRANSPORTATION' : 'INSPECTION'}</strong>
                <small>{new Date(row.created_at).toLocaleString()} · {row.listingLabel}</small>
              </div>
              <span className="status">{row.status.toUpperCase()}</span>
            </div>
            <p><strong>{row.name}</strong> · {row.phone} · {row.email}</p>
            {details.pickup && <p>Pickup: {details.pickup}</p>}
            {details.dropoff && <p>Drop-off: {details.dropoff}</p>}
            {details.preferred_date && <p>Preferred date: {details.preferred_date}{details.preferred_window ? ` · ${details.preferred_window}` : ''}</p>}
            {details.location && <p>Location: {details.location}</p>}
            {details.notes && <p>Notes: {details.notes}</p>}
            <div className="actions">
              <a className="btn secondary" href={`/listing/${row.listing_id}`}>VIEW LISTING</a>
              {row.status === 'new'
                ? <button className="btn primary" type="button" onClick={() => setStatus(row.id, 'handled')}>Mark handled</button>
                : <button className="btn" type="button" onClick={() => setStatus(row.id, 'new')}>Reopen</button>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
