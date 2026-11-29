import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { isUuid } from '@/lib/validation';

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
  if (!body || !isUuid(body.sellerId)) return NextResponse.json({ error: 'sellerId is required' }, { status: 400 });
  const patch: Record<string, boolean> = {};
  if (typeof body.verified === 'boolean') patch.verified = body.verified;
  if (typeof body.phone_verified === 'boolean') patch.phone_verified = body.phone_verified;
  if (!Object.keys(patch).length) return NextResponse.json({ error: 'No changes supplied' }, { status: 400 });
  const { error } = await supabase.from('profiles').update(patch).eq('id', body.sellerId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
