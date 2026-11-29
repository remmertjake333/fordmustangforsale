export const FEATURED_LIMIT = 6;

export function isObviousTestListing(listing: { asking_price?: number | string | null; description?: string | null }) {
  const price = Number(listing.asking_price);
  if (Number.isFinite(price) && price < 100) return true;
  return String(listing.description ?? '').toUpperCase().includes('TEST LISTING');
}

export type FeaturedListing = {
  id: string;
  year: number;
  year_half?: boolean | null;
  generation?: string | null;
  trim: string;
  body_style?: string | null;
  engine: string | null;
  transmission: string | null;
  mileage: number;
  asking_price: number;
  city: string;
  state: string;
  description: string | null;
  is_featured?: boolean | null;
  listing_photos: { storage_path: string; sort_order: number }[] | null;
};

export async function getFeaturedListings(): Promise<{ listings: FeaturedListing[]; error: boolean }> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return { listings: [], error: true };

  const params = new URLSearchParams({
    select: 'id,year,year_half,generation,trim,body_style,engine,transmission,mileage,asking_price,city,state,description,is_featured,listing_photos(storage_path,sort_order)',
    status: 'eq.active',
    asking_price: 'gte.100',
    or: '(description.is.null,description.not.ilike.*TEST LISTING*)',
    order: 'published_at.desc.nullslast,created_at.desc',
    limit: String(FEATURED_LIMIT),
  });

  try {
    const response = await fetch(`${base}/rest/v1/listings?${params}`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
      },
      next: { revalidate: 60 },
    });
    if (!response.ok) return { listings: [], error: true };
    const rows = (await response.json()) as FeaturedListing[];
    const listings = rows.filter((row) => !isObviousTestListing(row)).slice(0, FEATURED_LIMIT);
    return { listings, error: false };
  } catch {
    return { listings: [], error: true };
  }
}
