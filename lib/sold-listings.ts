import { isObviousTestListing } from '@/lib/featured-listings';

export type SoldListing = {
  id: string;
  year: number;
  year_half?: boolean | null;
  trim: string;
  body_style?: string | null;
  engine: string | null;
  mileage: number;
  city: string;
  state: string;
  sold_price: number | null;
  sold_at: string | null;
  description: string | null;
  asking_price: number | null;
  listing_photos: { storage_path: string; sort_order: number }[] | null;
};

export async function getSoldListings(limit = 24): Promise<{ listings: SoldListing[]; error: boolean }> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return { listings: [], error: true };
  const params = new URLSearchParams({
    select: 'id,year,year_half,trim,body_style,engine,mileage,city,state,sold_price,sold_at,description,asking_price,listing_photos(storage_path,sort_order)',
    status: 'eq.sold',
    order: 'sold_at.desc.nullslast',
    limit: String(limit),
  });
  try {
    const response = await fetch(`${base}/rest/v1/listings?${params}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
      next: { revalidate: 60 },
    });
    if (!response.ok) return { listings: [], error: true };
    const rows = (await response.json()) as SoldListing[];
    return { listings: rows.filter((row) => !isObviousTestListing(row)), error: false };
  } catch {
    return { listings: [], error: true };
  }
}
