'use client';

import { useEffect, useRef, useState } from 'react';
import Header from '@/components/Header';
import SellProgress from '@/components/SellProgress';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

export default function Description() {
  const [id, setId] = useState('');
  const [description, setDescription] = useState('');
  const [equipment, setEquipment] = useState('');
  const [modifications, setModifications] = useState('');
  const [history, setHistory] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const dirty = useRef(false);

  useEffect(() => {
    const listingId = new URLSearchParams(window.location.search).get('listing_id') || '';
    setId(listingId);
    if (!listingId) return;
    let ignore = false;
    const supabase = createSupabaseBrowserClient();
    void Promise.resolve(supabase.from('listings').select('description,equipment,modifications,history').eq('id', listingId).maybeSingle())
      .then(({ data }) => {
        if (ignore || dirty.current || !data) return;
        setDescription(data.description ?? '');
        setEquipment(data.equipment ?? '');
        setModifications(data.modifications ?? '');
        setHistory(data.history ?? '');
      })
      .finally(() => { if (!ignore) setReady(true); });
    return () => { ignore = true; };
  }, []);

  async function save() {
    if (!id) return;
    setBusy(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const { error: updateError } = await supabase.from('listings').update({ description, equipment, modifications, history }).eq('id', id);
    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }
    window.location.href = `/sell/payment?listing_id=${id}`;
  }

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>LIST YOUR MUSTANG — <span className="lime">DESCRIPTION</span></h1>
          <p>Tell buyers what makes the car worth a look. The public title stays the one generated from year, trim, and body style.</p>
        </div>
        <SellProgress current={3} />
        <section className="panel" style={{ padding: 28 }}>
          <div className="stack">
            <label>Description<textarea className="input textarea" rows={7} value={description} onChange={(e) => { dirty.current = true; setDescription(e.target.value); }} placeholder="Describe condition, maintenance, ownership, recent work, and anything a buyer should know." /></label>
            <label>Equipment & Features<textarea className="input textarea" rows={5} value={equipment} onChange={(e) => { dirty.current = true; setEquipment(e.target.value); }} placeholder="Seats, audio, options, packages, and anything a buyer would expect to see." /></label>
            <label>Modifications & Upgrades<textarea className="input textarea" rows={5} value={modifications} onChange={(e) => { dirty.current = true; setModifications(e.target.value); }} placeholder="Wheels, suspension, exhaust, tune, or anything that is not stock." /></label>
            <label>Vehicle History<textarea className="input textarea" rows={5} value={history} onChange={(e) => { dirty.current = true; setHistory(e.target.value); }} placeholder="Ownership history, accidents, service records, title information, etc." /></label>
          </div>
          {error && <div className="error">{error}</div>}
          <button className="btn primary" onClick={save} disabled={busy || !id || !ready}>{busy ? 'SAVING…' : 'SAVE & CONTINUE TO PAYMENT →'}</button>
        </section>
      </main>
    </>
  );
}
