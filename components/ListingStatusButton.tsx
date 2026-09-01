'use client';
import { useState } from 'react';
export default function ListingStatusButton({ listingId, status }: { listingId:string; status:'active'|'paused'|'sold' }) {
  const [busy,setBusy]=useState(false);
  async function change(next:'active'|'paused'|'sold') {
    if (next==='sold' && !confirm('Mark this Excursion as sold?')) return;
    setBusy(true);
    const r=await fetch('/api/listings/status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({listingId,status:next})});
    if(r.ok) window.location.reload(); else { setBusy(false); alert('Unable to update the listing.'); }
  }
  if(status==='sold') return <span className="status">SOLD</span>;
  return <button className="btn secondary" disabled={busy} onClick={()=>change(status==='active'?'sold':'active')}>{busy?'SAVING…':status==='active'?'MARK SOLD':'REACTIVATE'}</button>;
}
