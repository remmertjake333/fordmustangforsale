import { NextResponse } from 'next/server';

import { createClient } from '@supabase/supabase-js';

import Stripe from 'stripe';
import { chargedAmountCents } from '@/lib/pricing';

import crypto from 'node:crypto';

function stripeId(value: unknown) {
  if (typeof value === 'string' && value.length > 0) return value;
  if (!value || typeof value !== 'object' || !('id' in value)) return null;
  const id = (value as { id?: unknown }).id;
  if (typeof id === 'string' && id.length > 0) return id;
  return null;
}

function verifyStripeSignature(payload: string, signature: string, secret: string) {
  const parts = signature.split(',');
  const timestamp = parts.find(p => p.startsWith('t='))?.slice(2);
  const signatures = parts.filter(p => p.startsWith('v1=')).map(p => p.slice(3));
  if (!timestamp || signatures.length === 0) return false;
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
  return signatures.some(sig => sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)));
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !url || !serviceKey || !process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: 'Webhook is not configured' }, { status: 503 });
  const raw = await request.text();
  const signature = request.headers.get('stripe-signature');
  if (!signature || !verifyStripeSignature(raw, signature, secret)) return NextResponse.json({ error: 'Invalid Stripe signature' }, { status: 400 });
  let event: {
    id: string;
    type: string;
    data: {
      object: {
        id?: string;
        customer?: string | null;
        subscription?: string | null;
        currency?: string | null;
        amount_total?: number | null;
        amount_paid?: number | null;
        invoice?: string | null;
        metadata?: { listing_id?: string; seller_id?: string } | null;
        payment_status?: string | null;
        payment_intent?: string | null;
        parent?: {
          subscription_details?: {
            subscription?: unknown;
            metadata?: { listing_id?: string; seller_id?: string } | null;
          } | null;
        } | null;
        subscription_details?: { metadata?: { listing_id?: string; seller_id?: string } | null } | null;
        lines?: { data?: { metadata?: { listing_id?: string; seller_id?: string } | null }[] };
        status?: string;
        cancel_at_period_end?: boolean;
        cancel_at?: number | null;
        items?: { data?: { current_period_end?: number }[] };
      };
    };
  };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }

  const admin = createClient(url, serviceKey);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const { error: eventError } = await admin.from('stripe_events').insert({ id: event.id, event_type: event.type });
  if (eventError) {
    if (eventError.code === '23505') return NextResponse.json({ received: true, duplicate: true });
    return NextResponse.json({ error: 'Could not record event' }, { status: 500 });
  }

if (event.type === 'checkout.session.completed') {
  const session = event.data.object;
const stripeSubscriptionResponse = session.subscription
  ? await stripe.subscriptions.retrieve(session.subscription)
  : null;

const stripeSubscription = stripeSubscriptionResponse as {
  status?: string;
  cancel_at_period_end?: boolean;
  items?: { data?: { current_period_end?: number }[] };
} | null;
const subscriptionData = stripeSubscription;
  const listingId = session.metadata?.listing_id;
  const sellerId = session.metadata?.seller_id;

  console.log('CHECKOUT WEBHOOK:', {
    eventId: event.id,
    listingId,
    sellerId,
    customer: session.customer,
    subscription: session.subscription,
    paymentIntent: session.payment_intent,
    paymentStatus: session.payment_status,
    amountTotal: session.amount_total,
  });

  // Do not require payment_status === 'paid'. A 100%-off promotion code completes
  // checkout with payment_status no_payment_required and amount_total 0, and still activates.
  if (listingId && sellerId) {
    const { error: listingError } = await admin
      .from('listings')
      .update({
        status: 'active',
        published_at: new Date().toISOString(),
      })
      .eq('id', listingId)
      .eq('seller_id', sellerId)
      .eq('status', 'pending_payment');

    if (listingError) {
      console.error('LISTING UPDATE ERROR:', listingError);
      return NextResponse.json(
        { error: 'Could not activate listing' },
        { status: 500 }
      );
    }

    const { error: subscriptionError } = await admin
      .from('subscriptions')
      .upsert(
        {
          seller_id: sellerId,
          listing_id: listingId,
          stripe_customer_id: session.customer,
          stripe_subscription_id: session.subscription,
         status: stripeSubscription?.status ?? 'active',
current_period_end: subscriptionData?.items?.data?.[0]?.current_period_end
  ? new Date(subscriptionData.items.data[0].current_period_end * 1000).toISOString()
  : null,
cancel_at_period_end: stripeSubscription?.cancel_at_period_end ?? false,
price_cents: chargedAmountCents(session.amount_total),
        },
        { onConflict: 'stripe_subscription_id' }
      );

    if (subscriptionError) {
      console.error('SUBSCRIPTION INSERT ERROR:', subscriptionError);
      return NextResponse.json(
        { error: 'Could not create subscription' },
        { status: 500 }
      );
    }

const invoiceId = session.invoice;

if (invoiceId) {
  const { error: paymentError } = await admin
    .from('listing_payments')
    .upsert(
      {
        listing_id: listingId,
        seller_id: sellerId,
        stripe_payment_id: invoiceId,
        amount_cents: chargedAmountCents(session.amount_total),
        currency: session.currency ?? 'usd',
        status: 'paid',
      },
      { onConflict: 'stripe_payment_id' }
    );

  if (paymentError) {
    console.error('PAYMENT INSERT ERROR:', paymentError);
    return NextResponse.json(
      { error: 'Could not record payment' },
      { status: 500 }
    );
  }
}

    console.log('CHECKOUT WEBHOOK SUCCESS:', {
      listingId,
      sellerId,
    });
  }
}

if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {

  const subscription = event.data.object;

  const { data: row } = await admin
    .from('subscriptions')
    .select('listing_id,seller_id')
    .eq('stripe_subscription_id', subscription.id)
    .maybeSingle();

  if (row) {

    const status = subscription.status ?? 'unknown';

    const cancellationScheduled =
      !!subscription.cancel_at_period_end ||
      !!subscription.cancel_at;

    const itemPeriodEnd = subscription.items?.data?.[0]?.current_period_end;

    const periodEnd =
      itemPeriodEnd
        ? new Date(itemPeriodEnd * 1000).toISOString()
        : subscription.cancel_at
          ? new Date(subscription.cancel_at * 1000).toISOString()
          : null;

    await admin
      .from('subscriptions')
      .update({
        status,
        current_period_end: periodEnd,
        cancel_at_period_end: cancellationScheduled
      })
      .eq('stripe_subscription_id', subscription.id);

    const shouldExpire =
      event.type === 'customer.subscription.deleted' ||
      ['canceled', 'unpaid', 'incomplete_expired'].includes(status);

    if (shouldExpire) {
      const { data: listingRow } = await admin.from('listings').select('status').eq('id', row.listing_id).maybeSingle();
      // A sold listing stays sold. Canceling its subscription must not mark it expired.
      if (listingRow?.status !== 'sold') {
        await admin
          .from('listings')
          .update({ status: 'expired' })
          .eq('id', row.listing_id)
          .eq('seller_id', row.seller_id)
          .in('status', ['active', 'paused', 'pending_payment']);
      }
    }

  }

}

  if (event.type === 'invoice.paid') {
    const invoice = event.data.object;
    const subscriptionId = stripeId(invoice.subscription) ?? stripeId(invoice.parent?.subscription_details?.subscription);
    const metadata = invoice.parent?.subscription_details?.metadata
      ?? invoice.subscription_details?.metadata
      ?? invoice.lines?.data?.find((line) => line.metadata?.listing_id)?.metadata;
    if (subscriptionId && invoice.id && typeof invoice.amount_paid === 'number') {
      const { data: row } = await admin
        .from('subscriptions')
        .select('listing_id,seller_id')
        .eq('stripe_subscription_id', subscriptionId)
        .maybeSingle();
      const listingId = row?.listing_id ?? metadata?.listing_id;
      const sellerId = row?.seller_id ?? metadata?.seller_id;
      const amount = chargedAmountCents(invoice.amount_paid);
      if (row) {
        const { error: priceError } = await admin
          .from('subscriptions')
          .update({ price_cents: amount })
          .eq('stripe_subscription_id', subscriptionId);
        if (priceError) {
          console.error('INVOICE PRICE UPDATE ERROR:', priceError);
          return NextResponse.json({ error: 'Could not record invoice amount' }, { status: 500 });
        }
      }
      if (listingId && sellerId) {
        const { error: paymentError } = await admin.from('listing_payments').upsert({
          listing_id: listingId,
          seller_id: sellerId,
          stripe_payment_id: invoice.id,
          amount_cents: amount,
          currency: invoice.currency ?? 'usd',
          status: 'paid',
        }, { onConflict: 'stripe_payment_id' });
        if (paymentError) {
          console.error('INVOICE PAYMENT ERROR:', paymentError);
          return NextResponse.json({ error: 'Could not record invoice payment' }, { status: 500 });
        }
      }
    }
  }

  if (event.type === 'invoice.payment_failed') {
    const invoice = event.data.object;
    const subscriptionId = invoice.subscription;
    if (subscriptionId) await admin.from('subscriptions').update({ status: 'past_due' }).eq('stripe_subscription_id', subscriptionId);
  }

  return NextResponse.json({ received: true });
}
