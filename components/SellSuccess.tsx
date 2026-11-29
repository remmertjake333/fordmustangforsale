'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import SellProgress from '@/components/SellProgress';
import { formatUsd, listingTitle } from '@/lib/listing-display';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

type ListingState = {
  id: string;
  status: string;
  year: number;
  trim: string;
  year_half?: boolean | null;
  body_style?: string | null;
  engine: string;
  city: string;
  state: string;
  asking_price: number;
};

export default function SellSuccess() {
  const [listingId, setListingId] = useState('');
  const [listing, setListing] = useState<ListingState | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('listing_id') || '';
    setListingId(id);
    if (!id) {
      setMissing(true);
      return;
    }
    let stop = false;
    const supabase = createSupabaseBrowserClient();

    async function load() {
      const { data, error } = await supabase
        .from('listings')
        .select('id,status,year,year_half,trim,body_style,engine,city,state,asking_price')
        .eq('id', id)
        .maybeSingle();
      if (stop) return data?.status ?? null;
      if (error) return 'retry';
      if (!data) {
        setMissing(true);
        return null;
      }
      setListing(data as ListingState);
      setMissing(false);
      return data.status as string;
    }

    async function watch() {
      for (let attempt = 0; attempt < 10; attempt++) {
        const status = await load();
        if (stop || status === 'active' || status === null) return;
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    void watch();
    return () => { stop = true; };
  }, []);

  const title = listing ? listingTitle(listing) : 'Your Mustang';
  const live = listing?.status === 'active';
  const pending = listing?.status === 'pending_payment';

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>{missing ? 'LISTING ' : live ? 'YOUR MUSTANG IS ' : 'PAYMENT '}<span className="lime">{missing ? 'NOT FOUND' : live ? 'LIVE' : 'RECEIVED'}</span></h1>
          <p>{live ? 'Buyers can find this listing in search.' : missing ? 'Open your dashboard to see saved listings.' : 'Stripe is confirming the subscription. Your vehicle details are saved.'}</p>
        </div>
        <SellProgress current={live ? 6 : 5} />
        <section className="panel" style={{ padding: 28 }}>
          {!listing && !missing && <p>Checking your listing…</p>}
          {missing && <div className="error">We could not find that listing on this account. Open your dashboard to see saved listings.</div>}
          {listing && (
            <>
              <h2>{title.toUpperCase()}</h2>
              <p>{listing.engine} · {formatUsd(listing.asking_price)} · {listing.city}, {listing.state}</p>
              {live && <div className="success">This listing is active. You can view it, edit it, or manage billing from the dashboard.</div>}
              {pending && <div className="success">Payment is processing. This page checks every few seconds. The listing goes live as soon as Stripe confirms it — you do not need to start the form over.</div>}
              {!live && !pending && <div className="success">This listing is saved with status {listing.status.replace(/_/g, ' ')}. If checkout did not finish, you can return to payment from the dashboard.</div>}
            </>
          )}
          <div className="actions">
            {live && listingId && <a className="btn primary" href={`/listing/${listingId}`}>VIEW LIVE LISTING</a>}
            {pending && listingId && <a className="btn" href={`/sell/payment?listing_id=${listingId}`}>REVIEW PAYMENT</a>}
            <a className="btn" href="/dashboard">GO TO DASHBOARD</a>
          </div>
        </section>
      </main>
    </>
  );
}
