import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { cleanText, isEmail, isUuid } from '@/lib/validation';
import { createClient } from '@supabase/supabase-js';
import { sendTransactionalEmail } from '@/lib/email';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || !isUuid(body.listing_id) || !isUuid(body.seller_id) || !isEmail(body.email)) return NextResponse.json({ error: 'Please provide valid contact information.' }, { status: 400 });
  const name = cleanText(body.name, 100), message = cleanText(body.message, 3000), phone = cleanText(body.phone, 50);
  if (!name || !message) return NextResponse.json({ error: 'Name and message are required.' }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const key = user ? `user:${user.id}` : `ip:${forwarded}`;
  const { data: allowed, error: rateError } = await supabase.rpc('consume_inquiry_rate_limit', { p_rate_key: key, p_limit: 5, p_window_seconds: 3600 });
  if (rateError) return NextResponse.json({ error: 'Unable to process inquiry right now.' }, { status: 503 });
  if (!allowed) return NextResponse.json({ error: 'Too many inquiries. Please try again later.' }, { status: 429 });
  const { data: listing } = await supabase.from('listings').select('id,seller_id').eq('id', body.listing_id).eq('seller_id', body.seller_id).eq('status','active').maybeSingle();
  if (!listing) return NextResponse.json({ error: 'Listing is no longer available.' }, { status: 404 });
  const { error } = await supabase.from('inquiries').insert({ listing_id: listing.id, seller_id: listing.seller_id, buyer_id: user?.id ?? null, name, email: cleanText(body.email, 200), phone: phone || null, message });
if (error) return NextResponse.json({ error: 'Unable to send inquiry.' }, { status: 400 });

  // Email is optional. The inquiry remains stored even if email delivery is not configured or fails.
  if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: sellerAuth } = await admin.auth.admin.getUserById(listing.seller_id);
    if (sellerAuth.user?.email) {
      await sendTransactionalEmail({
        to: sellerAuth.user.email,
        subject: 'New Ford Excursion inquiry',
        html: `<h2>New inquiry on your Ford Excursion</h2><p><strong>Buyer:</strong> ${name}</p><p><strong>Email:</strong> ${cleanText(body.email, 200)}</p>${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}<p>${message.replace(/\n/g, '<br>')}</p><p>Log in to your seller dashboard to manage the inquiry.</p>`,
      });
    }
  }
  return NextResponse.json({ ok: true });
}
