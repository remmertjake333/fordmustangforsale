import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { configuredSiteUrl } from '@/lib/navigation';
import { isUuid } from '@/lib/validation';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: 'Stripe is not configured yet. Add STRIPE_SECRET_KEY and STRIPE_PRICE_ID.' }, { status: 503 });
  if (!process.env.STRIPE_PRICE_ID) return NextResponse.json({ error: 'STRIPE_PRICE_ID is not configured.' }, { status: 503 });
  const body = await request.json();
  const listingId = body.listingId as string;
  if (!isUuid(listingId)) return NextResponse.json({ error: 'listingId is required' }, { status: 400 });
  const { data: listing } = await supabase.from('listings').select('id,status').eq('id', listingId).eq('seller_id', user.id).single();
  if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
  if (listing.status !== 'draft' && listing.status !== 'pending_payment') return NextResponse.json({ error: 'Listing is not ready for payment' }, { status: 400 });

  const site = configuredSiteUrl();
  const params = new URLSearchParams();
  params.set('mode', 'subscription');
  params.set('allow_promotion_codes', 'true');
  params.set('line_items[0][price]', process.env.STRIPE_PRICE_ID);
  params.set('line_items[0][quantity]', '1');
  params.set('success_url', `${site}/sell/success?listing_id=${listingId}`);
  params.set('cancel_url', `${site}/sell/payment?payment=cancelled&listing_id=${listingId}`);
  params.set('client_reference_id', listingId);
  params.set('customer_email', user.email ?? '');
  params.set('metadata[listing_id]', listingId);
  params.set('metadata[seller_id]', user.id);
  params.set('subscription_data[metadata][listing_id]', listingId);
  params.set('subscription_data[metadata][seller_id]', user.id);

  const stripeResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  });
  const session = await stripeResponse.json();
  if (!stripeResponse.ok) return NextResponse.json({ error: session.error?.message ?? 'Stripe checkout failed' }, { status: 502 });
  await supabase.from('listings').update({ status: 'pending_payment' }).eq('id', listingId).eq('seller_id', user.id);
  return NextResponse.json({ url: session.url });
}
