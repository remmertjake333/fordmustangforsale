import type { MetadataRoute } from 'next';
import { getPublishedPosts } from '@/lib/blog';
import { siteUrl, supabaseConfigured } from '@/lib/site';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticPages: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/browse`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${base}/sold`, changeFrequency: 'daily', priority: 0.7 },
    { url: `${base}/sell`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/blog`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/guide`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/contact`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: 'monthly', priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: 'monthly', priority: 0.2 },
    { url: `${base}/refund`, changeFrequency: 'monthly', priority: 0.2 },
    ...getPublishedPosts().map((post) => ({
      url: `${base}/blog/${post.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ];

  if (!supabaseConfigured()) return staticPages;

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.from('listings').select('id,updated_at').eq('status', 'active').limit(5000);
    return [
      ...staticPages,
      ...(data ?? []).map((listing) => ({
        url: `${base}/listing/${listing.id}`,
        lastModified: new Date(listing.updated_at),
        changeFrequency: 'daily' as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticPages;
  }
}
