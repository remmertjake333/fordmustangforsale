'use client';

import { useState } from 'react';
import MarkSoldDialog from '@/components/MarkSoldDialog';

export default function ListingStatusButton({ listingId, status, label }: { listingId: string; status: 'active' | 'paused' | 'sold'; label?: string }) {
  const [busy, setBusy] = useState(false);
  async function reactivate() {
    setBusy(true);
    const response = await fetch('/api/listings/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ listingId, status: 'active' }) });
    if (response.ok) window.location.reload();
    else { setBusy(false); alert('Unable to update the listing.'); }
  }
  if (status === 'sold') return <span className="status">SOLD</span>;
  if (status === 'active') return <MarkSoldDialog listingId={listingId} label={label} />;
  return <button className="btn secondary" disabled={busy} onClick={reactivate}>{busy ? 'SAVING…' : 'REACTIVATE'}</button>;
}
