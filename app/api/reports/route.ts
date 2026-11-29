import { NextResponse } from 'next/server';
import { allowRate, clientKey } from '@/lib/rate-limit';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { cleanText, isUuid } from '@/lib/validation';

const REASONS = new Set(['misleading', 'spam', 'stolen', 'prohibited', 'other']);

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || body.company_website) return NextResponse.json({ ok: true });
  if (!isUuid(body.listing_id) || !REASONS.has(String(body.reason))) {
    return NextResponse.json({ error: 'Choose a listing and a reason.' }, { status: 400 });
  }
  const details = cleanText(body.details, 2000);
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const limit = await allowRate(supabase, `report:${clientKey(request, user?.id)}`, 5, 3600);
  if (!limit.ok) return NextResponse.json({ error: limit.error }, { status: limit.status });

  const { error } = await supabase.from('listing_reports').insert({
    listing_id: body.listing_id,
    reporter_id: user?.id ?? null,
    reason: body.reason,
    details: details || null,
    status: 'open',
  });
  if (error) return NextResponse.json({ error: 'This listing cannot be reported right now.' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
