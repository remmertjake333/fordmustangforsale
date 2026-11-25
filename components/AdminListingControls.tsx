'use client';

import { useState } from 'react';
import MarkSoldDialog from '@/components/MarkSoldDialog';

export default function AdminListingControls({ listingId, status, featured, label, soldPrice }: { listingId: string; status: string; featured: boolean; label?: string; soldPrice?: number | null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function patch(payload: Record<string, unknown>) {
    setBusy(true);
    setError('');
    const response = await fetch('/api/admin/listings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ listingId, ...payload }) });
    const data = await response.json();
    if (!response.ok) setError(data.error || 'Update failed');
    else location.reload();
    setBusy(false);
  }
  return (
    <div className="admin-controls">
      <button className="btn secondary" disabled={busy} onClick={() => patch({ is_featured: !featured })}>{featured ? 'UNFEATURE' : 'FEATURE'}</button>
      {status === 'active' && <button className="btn secondary" disabled={busy} onClick={() => patch({ status: 'paused' })}>PAUSE</button>}
      {(status === 'paused' || status === 'rejected') && <button className="btn secondary" disabled={busy} onClick={() => patch({ status: 'active' })}>ACTIVATE</button>}
      {(status === 'active' || status === 'paused') && <MarkSoldDialog listingId={listingId} label={label} mode="admin" />}
      {status === 'sold' && <MarkSoldDialog listingId={listingId} label={label} mode="admin" initialPrice={soldPrice ? String(soldPrice) : ''} />}
      {status !== 'rejected' && status !== 'sold' && <button className="btn danger" disabled={busy} onClick={() => patch({ status: 'rejected' })}>REJECT</button>}
      {error && <small className="error">{error}</small>}
    </div>
  );
}
