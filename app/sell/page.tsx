'use client';

import { FormEvent, useEffect, useState } from 'react';
import Header from '@/components/Header';
import SellProgress from '@/components/SellProgress';
import VehicleFormFields from '@/components/VehicleFormFields';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { VehicleDraft, emptyVehicleDraft, listingColumns, vehicleError } from '@/lib/vehicle';

export default function Sell() {
  const [draft, setDraft] = useState<VehicleDraft>(emptyVehicleDraft);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verify') === 'email') {
      setNotice('Confirm your email before you continue. The confirmation link is in the message from signup.');
    }
    const payment = params.get('payment');
    const listingId = params.get('listing_id') || '';
    if (!listingId) return;
    if (payment === 'success') {
      window.location.replace(`/sell/success?listing_id=${encodeURIComponent(listingId)}`);
    } else if (payment === 'cancelled') {
      window.location.replace(`/sell/payment?payment=cancelled&listing_id=${encodeURIComponent(listingId)}`);
    }
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const validation = vehicleError(draft);
    if (validation) {
      setError(validation);
      return;
    }
    setBusy(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = '/login?next=/sell';
      return;
    }
    if (!user.email_confirmed_at) {
      setError('Confirm your email before creating a listing. Open the confirmation link, then come back to this form.');
      setBusy(false);
      return;
    }
    const payload = {
      seller_id: user.id,
      status: 'draft',
      ...listingColumns(draft),
    };
    const { data, error: insertError } = await supabase.from('listings').insert(payload).select('id').single();
    if (insertError || !data) {
      setError(insertError?.message || 'Could not save the listing.');
      setBusy(false);
      return;
    }
    window.location.href = `/sell/photos?listing_id=${data.id}`;
  }

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>SELL YOUR <span className="lime">MUSTANG</span></h1>
          <p>Email confirmation is required before a listing can be saved. Buyers will see your member date and listing history.</p>
        </div>
        <SellProgress current={1} />
        <form onSubmit={submit} className="panel" style={{ padding: 28 }}>
          <h2>VEHICLE <span className="lime">INFORMATION</span></h2>
          <div className="form">
            <VehicleFormFields draft={draft} onChange={setDraft} />
          </div>
          {notice && <div className="notice" style={{ marginTop: 18 }}>{notice}</div>}
          {error && <div className="error" style={{ marginTop: 18 }}>{error}</div>}
          <div style={{ marginTop: 24 }}>
            <button className="btn primary" disabled={busy}>{busy ? 'SAVING…' : 'SAVE & CONTINUE →'}</button>
          </div>
        </form>
      </main>
    </>
  );
}
