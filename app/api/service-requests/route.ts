import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { parseServiceRequest } from '@/lib/service-requests';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const parsed = parseServiceRequest(body as Record<string, unknown>);
  if ('honeypot' in parsed && parsed.honeypot) return NextResponse.json({ ok: true });
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const key = `service:${user ? `user:${user.id}` : `ip:${forwarded}`}`;
  const { data: allowed, error: rateError } = await supabase.rpc('consume_inquiry_rate_limit', { p_rate_key: key, p_limit: 5, p_window_seconds: 3600 });
  if (rateError) return NextResponse.json({ error: 'Unable to send that request right now.' }, { status: 503 });
  if (!allowed) return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });

  const { data: listing } = await supabase.from('listings').select('id').eq('id', parsed.listingId).eq('status', 'active').maybeSingle();
  if (!listing) return NextResponse.json({ error: 'This listing is no longer available.' }, { status: 404 });

  const { error } = await supabase.from('service_requests').insert({
    type: parsed.type,
    listing_id: parsed.listingId,
    user_id: user?.id ?? null,
    name: parsed.name,
    email: parsed.email,
    phone: parsed.phone,
    details: parsed.details,
    status: 'new',
  });
  if (error) return NextResponse.json({ error: 'Unable to save that request. If this keeps happening, the service request table may not be installed yet.' }, { status: 503 });
  return NextResponse.json({ ok: true });
}
