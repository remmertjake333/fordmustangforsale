import type { SupabaseClient } from '@supabase/supabase-js';

export async function allowRate(
  supabase: SupabaseClient,
  key: string,
  limit: number,
  windowSeconds: number,
) {
  const { data, error } = await supabase.rpc('consume_inquiry_rate_limit', {
    p_rate_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) return { ok: false as const, status: 503, error: 'Unable to process that right now.' };
  if (!data) return { ok: false as const, status: 429, error: 'Too many requests. Please try again later.' };
  return { ok: true as const };
}

export function clientKey(request: Request, userId?: string | null) {
  if (userId) return `user:${userId}`;
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return `ip:${forwarded || 'unknown'}`;
}
