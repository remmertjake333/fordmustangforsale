import type { Metadata } from 'next';
import Header from '@/components/Header';
import ListingView, { type ListingViewData, type SellerViewData } from '@/components/ListingView';
import { listingDocumentTitle, listingMetaDescription, listingPhotoUrl, listingTitle, sortedPhotoPaths, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { SAMPLE_LISTINGS, SAMPLE_SELLER } from '@/lib/sample-listings';
import { SITE_NAME } from '@/lib/site';
import { createSupabaseServerClient } from '@/lib/supabase-server';

function sampleById(id: string) {
  return SAMPLE_LISTINGS.find((listing) => listing.id === id) ?? null;
}

async function getPublicListing(id: string) {
  const sample = sampleById(id);
  if (sample) return { listing: sample as ListingViewData, error: null, sample: true };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('listings')
    .select('*, listing_photos(id,storage_path,sort_order)')
    .eq('id', id)
    .in('status', ['active', 'sold'])
    .maybeSingle();
  return { listing: data as (ListingViewData & { listing_photos?: { storage_path: string; sort_order: number }[] | null }) | null, error, sample: false };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { listing, sample } = await getPublicListing(id);
  if (!listing) return { title: 'Listing not found', robots: { index: false, follow: false } };
  const title = listingDocumentTitle(listing);
  const description = listingMetaDescription(listing);
  const storedPhotos = 'listing_photos' in listing ? listing.listing_photos : null;
  const image = sample ? PLACEHOLDER_PHOTO : listingPhotoUrl(sortedPhotoPaths(storedPhotos)[0]);
  return {
    title,
    description,
    alternates: { canonical: `/listing/${id}` },
    robots: sample ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      type: 'website',
      url: `/listing/${id}`,
      images: image ? [{ url: image, alt: listingTitle(listing) }] : undefined,
    },
  };
}

export default async function Listing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { listing, error, sample } = await getPublicListing(id);
  if (error || !listing) {
    return (
      <>
        <Header />
        <main className="container">
          <div className="pagehead">
            <h1>LISTING <span className="lime">NOT FOUND</span></h1>
            <p>This Mustang may have been sold, paused, or removed.</p>
            <a className="btn primary" href="/browse">BACK TO SEARCH</a>
          </div>
        </main>
      </>
    );
  }

  if (sample) {
    return (
      <>
        <Header />
        <ListingView
          listing={listing}
          seller={SAMPLE_SELLER}
          photos={[PLACEHOLDER_PHOTO]}
          contact={{ name: '', email: '', phone: '' }}
          placeholder
        />
      </>
    );
  }

  const supabase = await createSupabaseServerClient();
  const photos = sortedPhotoPaths('listing_photos' in listing ? listing.listing_photos : null).map((path) => listingPhotoUrl(path)).filter(Boolean);
  const { data: seller } = await supabase.from('public_seller_profiles').select('id,display_name,city,state,seller_type,created_at,verified,phone_verified').eq('id', listing.seller_id).maybeSingle();
  const { data: { user } } = await supabase.auth.getUser();
  let contact = { name: '', email: user?.email ?? '', phone: '' };
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('display_name,phone').eq('id', user.id).maybeSingle();
    contact = { name: profile?.display_name ?? '', email: user.email ?? '', phone: profile?.phone ?? '' };
  }

  return (
    <>
      <Header />
      <ListingView
        listing={listing}
        seller={(seller as SellerViewData) ?? { id: listing.seller_id }}
        photos={photos}
        viewerId={user?.id}
        contact={contact}
      />
    </>
  );
}
