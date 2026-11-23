'use client';

import { FormEvent, useState } from 'react';
import VehicleFormFields from '@/components/VehicleFormFields';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { VehicleDraft, draftFromListing, engineValue, vehicleError } from '@/lib/vehicle';

export default function EditListingForm({ listing }: { listing: { id: string; description?: string | null; equipment?: string | null; modifications?: string | null; history?: string | null } & Record<string, unknown> }) {
  const [draft, setDraft] = useState<VehicleDraft>(() => draftFromListing(listing));
  const [description, setDescription] = useState(String(listing.description ?? ''));
  const [equipment, setEquipment] = useState(String(listing.equipment ?? ''));
  const [modifications, setModifications] = useState(String(listing.modifications ?? ''));
  const [history, setHistory] = useState(String(listing.history ?? ''));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    const validation = vehicleError(draft);
    if (validation) {
      setError(validation);
      setMessage('');
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    const supabase = createSupabaseBrowserClient();
    const payload = {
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
      description,
      equipment,
      modifications,
      history,
    };
    const { error: updateError } = await supabase.from('listings').update(payload).eq('id', listing.id);
    if (updateError) setError(updateError.message);
    else setMessage('Listing saved successfully.');
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="panel" style={{ padding: 28 }}>
      <div className="form">
        <VehicleFormFields draft={draft} onChange={setDraft} />
        <div className="wide"><label>Description</label><textarea className="input textarea" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        <div className="wide"><label>Equipment</label><textarea className="input textarea" value={equipment} onChange={(e) => setEquipment(e.target.value)} /></div>
        <div className="wide"><label>Modifications</label><textarea className="input textarea" value={modifications} onChange={(e) => setModifications(e.target.value)} /></div>
        <div className="wide"><label>History</label><textarea className="input textarea" value={history} onChange={(e) => setHistory(e.target.value)} /></div>
      </div>
      {error && <div className="error" style={{ marginTop: 18 }}>{error}</div>}
      {message && <div className="success" style={{ marginTop: 18 }}>{message}</div>}
      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <button className="btn primary" disabled={busy}>{busy ? 'SAVING…' : 'SAVE CHANGES'}</button>
        <a className="btn secondary" href={`/listing/${listing.id}`}>VIEW LISTING</a>
      </div>
    </form>
  );
}
