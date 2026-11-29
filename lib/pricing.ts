/** Advertised listing price. The amount Stripe charges comes from STRIPE_PRICE_ID. */
export const DEFAULT_LISTING_PRICE_CENTS = 2900;

export function listingPriceCents() {
  const raw = Number(process.env.NEXT_PUBLIC_LISTING_PRICE_CENTS || process.env.LISTING_PRICE_CENTS || DEFAULT_LISTING_PRICE_CENTS);
  if (!Number.isFinite(raw) || raw <= 0) return DEFAULT_LISTING_PRICE_CENTS;
  return Math.round(raw);
}

export function listingPriceDollars() {
  return listingPriceCents() / 100;
}

export function listingPriceLabel() {
  return listingPriceDollars().toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function chargedAmountCents(amount: unknown) {
  const value = Number(amount);
  if (Number.isFinite(value) && value > 0) return Math.round(value);
  return listingPriceCents();
}
