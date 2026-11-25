import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';

const allowed = new Set(['active','paused','sold']);

export async function POST(req: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const listingId = body?.listingId as string | undefined;
  const status = body?.status as string | undefined;
  if (!listingId || !status || !allowed.has(status)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  if (status === 'sold') return NextResponse.json({ error: 'Enter the sale price to mark this listing sold.' }, { status: 400 });
  const { data: existing } = await supabase.from('listings').select('status').eq('id', listingId).eq('seller_id', user.id).maybeSingle();
  if (existing?.status === 'sold') return NextResponse.json({ error: 'Sold listings stay sold.' }, { status: 400 });

  const update: Record<string, unknown> = { status };
  if (status === 'sold') update.sold_at = new Date().toISOString();
  if (status === 'active') update.published_at = new Date().toISOString();
  if (status !== 'sold') update.sold_at = null;

  const { error } = await supabase.from('listings').update(update).eq('id', listingId).eq('seller_id', user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
