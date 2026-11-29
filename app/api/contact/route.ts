import { NextResponse } from 'next/server';
import { sendTransactionalEmail } from '@/lib/email';
import { allowRate, clientKey } from '@/lib/rate-limit';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { cleanText, isEmail } from '@/lib/validation';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || body.company_website) return NextResponse.json({ ok: true });
  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 200);
  const topic = cleanText(body.topic, 80) || 'General';
  const message = cleanText(body.message, 3000);
  if (!name || !message || !isEmail(email)) {
    return NextResponse.json({ error: 'Name, a valid email, and a message are required.' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const limit = await allowRate(supabase, `contact:${clientKey(request, user?.id)}`, 3, 3600);
  if (!limit.ok) return NextResponse.json({ error: limit.error }, { status: limit.status });

  const { error } = await supabase.from('contact_messages').insert({ name, email, topic, message });
  if (error) return NextResponse.json({ error: 'Unable to send that message right now.' }, { status: 400 });

  const inbox = process.env.CONTACT_TO;
  if (inbox && isEmail(inbox)) {
    await sendTransactionalEmail({
      to: inbox,
      subject: `Contact form: ${topic}`,
      html: `<p><strong>${name}</strong> (${email})</p><p>${message.replace(/\n/g, '<br>')}</p>`,
    });
  }
  return NextResponse.json({ ok: true });
}
