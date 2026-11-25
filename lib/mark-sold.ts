import { createClient } from '@supabase/supabase-js';
import { isUuid } from '@/lib/validation';
import { parseSalePrice } from '@/lib/sale-price';

type Actor = { id: string; isAdmin: boolean };

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

async function cancelStripeSubscription(subscriptionId: string) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return { ok: false as const, error: 'Stripe is not configured.' };
  const body = new URLSearchParams();
  body.set('prorate', 'false');
  body.set('invoice_now', 'false');
  const response = await fetch(`https://api.stripe.com/v1/subscriptions/${subscriptionId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (response.ok) return { ok: true as const };
  const payload = await response.json().catch(() => ({}));
  const code = payload?.error?.code as string | undefined;
  if (response.status === 404 || code === 'resource_missing') return { ok: true as const };
  return { ok: false as const, error: payload?.error?.message || 'Unable to cancel the Stripe subscription.' };
}

export async function markListingSold(actor: Actor, listingId: unknown, soldPriceInput: unknown) {
  if (!isUuid(listingId)) return { status: 400, error: 'A listing is required.' };
  const soldPrice = parseSalePrice(soldPriceInput);
  if (soldPrice === null) return { status: 400, error: 'Enter the sale price. It is shown publicly.' };
  const admin = adminClient();
  if (!admin) return { status: 503, error: 'Listing updates are not configured.' };

  const { data: listing, error: listingError } = await admin.from('listings').select('id,seller_id,status,sold_at').eq('id', listingId).maybeSingle();
  if (listingError || !listing) return { status: 404, error: 'Listing not found.' };
  if (!actor.isAdmin && listing.seller_id !== actor.id) return { status: 403, error: 'You can only mark your own listing sold.' };

  if (listing.status === 'sold') {
    if (!actor.isAdmin) return { ok: true as const, alreadySold: true };
    const { error } = await admin.from('listings').update({ sold_price: soldPrice }).eq('id', listing.id);
    if (error) return { status: 400, error: error.message };
    return { ok: true as const, updatedPrice: true };
  }

  if (!actor.isAdmin && listing.status !== 'active') return { status: 400, error: 'Only an active listing can be marked sold.' };
  if (actor.isAdmin && !['active', 'paused'].includes(listing.status)) return { status: 400, error: 'This listing cannot be marked sold.' };

  const { data: subscriptions, error: subscriptionError } = await admin
    .from('subscriptions')
    .select('id,stripe_subscription_id,status')
    .eq('listing_id', listing.id);
  if (subscriptionError) return { status: 503, error: 'Unable to look up the listing subscription.' };

  for (const subscription of subscriptions ?? []) {
    if (!subscription.stripe_subscription_id) continue;
    if (['canceled', 'incomplete_expired'].includes(subscription.status)) continue;
    const canceled = await cancelStripeSubscription(subscription.stripe_subscription_id);
    if (!canceled.ok) return { status: 502, error: canceled.error };
    await admin.from('subscriptions').update({ status: 'canceled', cancel_at_period_end: false }).eq('id', subscription.id);
  }

  const { error: updateError } = await admin.from('listings').update({
    status: 'sold',
    sold_price: soldPrice,
    sold_at: new Date().toISOString(),
    is_featured: false,
  }).eq('id', listing.id);
  if (updateError) return { status: 400, error: updateError.message };
  return { ok: true as const };
}
