import type { MetadataRoute } from 'next';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://fordexcursionforsale.com';
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from('listings').select('id,updated_at').eq('status','active').limit(5000);
  return [
    { url: base, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/browse`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${base}/sold`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${base}/sell`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/terms`, changeFrequency: 'monthly', priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: 'monthly', priority: 0.2 },
    ...(data ?? []).map((l) => ({ url: `${base}/listing/${l.id}`, lastModified: new Date(l.updated_at), changeFrequency: 'daily' as const, priority: 0.8 })),
  ];
}
