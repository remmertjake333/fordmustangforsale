import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json(
      { error: 'CRON_SECRET is not configured' },
      { status: 503 }
    );
  }

  const authorization = request.headers.get('authorization');

  if (authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    return NextResponse.json(
      { error: 'Database is not configured' },
      { status: 503 }
    );
  }

  const admin = createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const now = new Date().toISOString();

  const { data: subscriptions, error: subscriptionError } = await admin
    .from('subscriptions')
    .select('listing_id,seller_id,current_period_end,cancel_at_period_end,status')
    .not('current_period_end', 'is', null)
    .lte('current_period_end', now)
    .eq('cancel_at_period_end', true);

  if (subscriptionError) {
    console.error('EXPIRATION QUERY ERROR:', subscriptionError);

    return NextResponse.json(
      { error: 'Could not check subscriptions' },
      { status: 500 }
    );
  }

  let expired = 0;

  for (const subscription of subscriptions ?? []) {
    const { error } = await admin
      .from('listings')
      .update({ status: 'expired' })
      .eq('id', subscription.listing_id)
      .eq('seller_id', subscription.seller_id)
      .eq('status', 'active');

    if (error) {
      console.error('LISTING EXPIRATION ERROR:', {
        listingId: subscription.listing_id,
        error,
      });
      continue;
    }

    expired++;
  }

  return NextResponse.json({
    ok: true,
    checked: subscriptions?.length ?? 0,
    expired,
  });
}