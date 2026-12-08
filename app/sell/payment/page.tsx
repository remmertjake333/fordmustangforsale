'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import SellProgress from '@/components/SellProgress';
import { listingPriceLabel } from '@/lib/pricing';

export default function Payment() {
  const [id, setId] = useState('');
  const [cancelled, setCancelled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setId(params.get('listing_id') || '');
    setCancelled(params.get('payment') === 'cancelled');
  }, []);

  async function checkout() {
    setBusy(true);
    setError('');
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId: id }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Unable to start checkout.');
      setBusy(false);
      return;
    }
    window.location.href = data.url;
  }

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>SECURE <span className="lime">CHECKOUT</span></h1>
          <p>Almost there. Complete the {listingPriceLabel()}/month subscription to publish this Mustang.</p>
        </div>
        <SellProgress current={4} />
        {cancelled && (
          <div className="notice" style={{ marginBottom: 18 }}>
            Checkout was cancelled. You have not been charged. Your listing is saved, and you can finish payment whenever you are ready.
          </div>
        )}
        <section className="panel checkout-panel">
          <div>
            <h2>YOUR LISTING PLAN</h2>
            <div className="price">{listingPriceLabel()} <small>/MONTH</small></div>
            <ul>
              <li>Unlimited listing photos</li>
              <li>Detailed vehicle information</li>
              <li>A public seller profile with listing history</li>
              <li>Cancel anytime</li>
            </ul>
          </div>
          <div>
            <h2>ORDER <span className="lime">SUMMARY</span></h2>
            <div className="order-line"><span>Monthly listing subscription</span><strong>{listingPriceLabel()}</strong></div>
            <div className="order-total"><span>Today&apos;s total</span><strong>{listingPriceLabel()}</strong></div>
            <p className="muted">You will be redirected to Stripe&apos;s secure checkout, where you can enter a promotion code. Your listing becomes active after Stripe confirms checkout. You do not need to enter the vehicle again.</p>
            {error && <div className="error">{error}</div>}
            <button className="btn primary" onClick={checkout} disabled={busy || !id}>{busy ? 'OPENING SECURE CHECKOUT…' : `PAY ${listingPriceLabel()} & GO LIVE`}</button>
          </div>
        </section>
      </main>
    </>
  );
}
