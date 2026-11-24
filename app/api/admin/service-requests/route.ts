import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { isUuid } from '@/lib/validation';

async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') return null;
  return supabase;
}

export async function GET() {
  const supabase = await requireAdmin();
  if (!supabase) return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  const { count, error } = await supabase.from('service_requests').select('id', { count: 'exact', head: true }).eq('status', 'new');
  if (error) return NextResponse.json({ newCount: 0 });
  return NextResponse.json({ newCount: count ?? 0 });
}

export async function PATCH(request: Request) {
  const supabase = await requireAdmin();
  if (!supabase) return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  const body = await request.json().catch(() => null);
  const id = body?.id;
  const status = body?.status === 'handled' || body?.status === 'new' ? body.status : null;
  if (!isUuid(id) || !status) return NextResponse.json({ error: 'A request id and status are required.' }, { status: 400 });
  const { error } = await supabase.from('service_requests').update({ status }).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
