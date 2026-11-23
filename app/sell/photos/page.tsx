'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import SellProgress from '@/components/SellProgress';
import { listingPhotoUrl } from '@/lib/listing-display';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

type ExistingPhoto = { id: string; storage_path: string; sort_order: number };

export default function Photos() {
  const [id, setId] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [existing, setExisting] = useState<ExistingPhoto[]>([]);
  const [inputKey, setInputKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const listingId = new URLSearchParams(window.location.search).get('listing_id') || '';
    setId(listingId);
    if (!listingId) return;
    const supabase = createSupabaseBrowserClient();
    supabase.from('listing_photos').select('id,storage_path,sort_order').eq('listing_id', listingId).order('sort_order')
      .then(({ data }) => setExisting(data ?? []));
  }, []);

  async function uploadAndContinue() {
    if (!id) return;
    if (!files.length) {
      if (existing.length) window.location.href = `/sell/description?listing_id=${id}`;
      return;
    }
    if (existing.length + files.length > 20) {
      setError('Please upload no more than 20 photos.');
      return;
    }
    setBusy(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      window.location.href = `/login?next=${encodeURIComponent(`/sell/photos?listing_id=${id}`)}`;
      return;
    }
    const startOrder = existing.reduce((max, photo) => Math.max(max, photo.sort_order), -1) + 1;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 10 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        const { data } = await supabase.from('listing_photos').select('id,storage_path,sort_order').eq('listing_id', id).order('sort_order');
        setExisting(data ?? []);
        setFiles([]);
        setInputKey((key) => key + 1);
        setError(file.size > 10 * 1024 * 1024 ? `${file.name} is over 10MB. Photos saved before it were kept.` : `${file.name} must be a JPG, PNG, or WebP. Photos saved before it were kept.`);
        setBusy(false);
        return;
      }
      const path = `${user.id}/${id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error: uploadError } = await supabase.storage.from('listing-photos').upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) {
        const { data } = await supabase.from('listing_photos').select('id,storage_path,sort_order').eq('listing_id', id).order('sort_order');
        setExisting(data ?? []);
        setFiles([]);
        setInputKey((key) => key + 1);
        setError(`${file.name} was not saved. ${uploadError.message} Photos saved before it were kept.`);
        setBusy(false);
        return;
      }
      const { error: dbError } = await supabase.from('listing_photos').insert({ listing_id: id, storage_path: path, sort_order: startOrder + i });
      if (dbError) {
        const { data } = await supabase.from('listing_photos').select('id,storage_path,sort_order').eq('listing_id', id).order('sort_order');
        setExisting(data ?? []);
        setFiles([]);
        setInputKey((key) => key + 1);
        setError(`${file.name} was not saved. ${dbError.message} Photos saved before it were kept.`);
        setBusy(false);
        return;
      }
    }
    window.location.href = `/sell/description?listing_id=${id}`;
  }

  const canContinue = files.length > 0 || existing.length > 0;

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>LIST YOUR EXCURSION — <span className="lime">PHOTOS</span></h1>
          <p>Add clear photos of the exterior, interior, engine bay, tires, and modifications.</p>
        </div>
        <SellProgress current={2} />
        <section className="panel" style={{ padding: 28 }}>
          <input key={inputKey} className="input" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} />
          <p className="muted">{files.length} new photo(s) selected. {existing.length} already saved. Maximum 20 photos, 10MB each. JPG, PNG, or WebP.</p>
          {existing.length > 0 && (
            <div className="thumbs" style={{ marginBottom: 16 }}>
              {existing.map((photo) => <img key={photo.id} src={listingPhotoUrl(photo.storage_path)} alt="Saved listing photo" />)}
            </div>
          )}
          {error && <div className="error">{error}</div>}
          <div className="actions">
            <button className="btn primary" onClick={uploadAndContinue} disabled={busy || !id || !canContinue}>
              {busy ? 'UPLOADING…' : files.length ? 'UPLOAD & CONTINUE →' : 'CONTINUE →'}
            </button>
          </div>
          <p className="hint">One step uploads the photos and opens the description. You can come back to add more later.</p>
        </section>
      </main>
    </>
  );
}
