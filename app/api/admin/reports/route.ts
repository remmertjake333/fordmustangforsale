import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { isUuid } from '@/lib/validation';

const STATUSES = new Set(['open', 'reviewed', 'dismissed']);

async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') return null;
  return supabase;
}

export async function PATCH(request: Request) {
  const supabase = await requireAdmin();
  if (!supabase) return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || !isUuid(body.reportId) || !STATUSES.has(body.status)) {
    return NextResponse.json({ error: 'A report and a status are required.' }, { status: 400 });
  }
  const { error } = await supabase.from('listing_reports').update({ status: body.status }).eq('id', body.reportId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
