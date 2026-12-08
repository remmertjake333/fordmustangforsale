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

/**
 * Cents Stripe actually collected.
 * Zero is a real charge (a 100%-off invoice). Missing or invalid amounts fall back to the list price.
 */
export function chargedAmountCents(amount: unknown) {
  let value: unknown = amount;
  if (typeof value === 'string') {
    if (value.trim() === '') return listingPriceCents();
    value = Number(value);
  }
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return Math.round(value);
  return listingPriceCents();
}
