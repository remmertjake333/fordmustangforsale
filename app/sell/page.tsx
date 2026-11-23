'use client';

import { FormEvent, useEffect, useState } from 'react';
import Header from '@/components/Header';
import SellProgress from '@/components/SellProgress';
import VehicleFormFields from '@/components/VehicleFormFields';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { VehicleDraft, emptyVehicleDraft, engineValue, vehicleError } from '@/lib/vehicle';

export default function Sell() {
  const [draft, setDraft] = useState<VehicleDraft>(emptyVehicleDraft);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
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
    const payload = {
      seller_id: user.id,
      status: 'draft',
      year: Number(draft.year),
      trim: draft.trim.trim(),
      engine: engineValue(draft),
      drivetrain: draft.drivetrain,
      transmission: draft.transmission,
      mileage: Number(draft.mileage),
      exterior_color: draft.exterior_color.trim(),
      interior_color: draft.interior_color.trim() || null,
      vin: draft.vin.trim() || null,
      asking_price: Number(draft.asking_price),
      city: draft.city.trim(),
      state: draft.state,
      zip: draft.zip.trim() || null,
      title_status: draft.title_status.trim(),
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
          <h1>SELL YOUR <span className="lime">EXCURSION</span></h1>
          <p>Get your Excursion in front of serious buyers nationwide.</p>
        </div>
        <SellProgress current={1} />
        <form onSubmit={submit} className="panel" style={{ padding: 28 }}>
          <h2>VEHICLE <span className="lime">INFORMATION</span></h2>
          <div className="form">
            <VehicleFormFields draft={draft} onChange={setDraft} />
          </div>
          {error && <div className="error" style={{ marginTop: 18 }}>{error}</div>}
          <div style={{ marginTop: 24 }}>
            <button className="btn primary" disabled={busy}>{busy ? 'SAVING…' : 'SAVE & CONTINUE →'}</button>
          </div>
        </form>
      </main>
    </>
  );
}
