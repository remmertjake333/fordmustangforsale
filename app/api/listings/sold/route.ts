import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { markListingSold } from '@/lib/mark-sold';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sign in to mark a listing sold.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const result = await markListingSold(
    { id: user.id, isAdmin: user.app_metadata?.role === 'admin' },
    body?.listingId,
    body?.soldPrice,
  );
  if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
