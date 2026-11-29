import type { Metadata } from 'next';
import Header from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import SellerBadges from '@/components/SellerBadges';
import { formatMemberSince, formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { SAMPLE_LISTINGS, SAMPLE_SELLER } from '@/lib/sample-listings';
import { SITE_NAME } from '@/lib/site';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (id === 'sample') return { title: 'Placeholder seller', robots: { index: false, follow: false } };
  return { title: 'Seller profile', alternates: { canonical: `/seller/${id}` } };
}

export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (id === 'sample') {
    return (
      <>
        <Header />
        <SellerProfile
          name={SAMPLE_SELLER.display_name}
          city={SAMPLE_SELLER.city}
          state={SAMPLE_SELLER.state}
          sellerType={SAMPLE_SELLER.seller_type}
          createdAt={SAMPLE_SELLER.created_at}
          verified={SAMPLE_SELLER.verified}
          phoneVerified={SAMPLE_SELLER.phone_verified}
          listings={SAMPLE_LISTINGS}
          placeholder
        />
      </>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: seller } = await supabase.from('public_seller_profiles').select('id,display_name,city,state,seller_type,created_at,verified,phone_verified').eq('id', id).maybeSingle();
  const { data: listings } = await supabase
    .from('listings')
    .select('id,year,year_half,trim,body_style,engine,transmission,mileage,asking_price,sold_price,city,state,status,sold_at,listing_photos(storage_path,sort_order)')
    .eq('seller_id', id)
    .in('status', ['active', 'sold'])
    .order('created_at', { ascending: false });

  if (!seller && !listings?.length) {
    return (
      <>
        <Header />
        <main className="container">
          <div className="pagehead">
            <h1>SELLER <span className="lime">NOT FOUND</span></h1>
            <p>This profile is not public yet.</p>
            <a className="btn" href="/browse">BACK TO SEARCH</a>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <SellerProfile
        name={seller?.display_name || 'Mustang seller'}
        city={seller?.city}
        state={seller?.state}
        sellerType={seller?.seller_type}
        createdAt={seller?.created_at}
        verified={Boolean(seller?.verified)}
        phoneVerified={Boolean(seller?.phone_verified)}
        listings={listings ?? []}
      />
    </>
  );
}

function SellerProfile({
  name,
  city,
  state,
  sellerType,
  createdAt,
  verified,
  phoneVerified,
  listings,
  placeholder = false,
}: {
  name: string;
  city?: string | null;
  state?: string | null;
  sellerType?: string | null;
  createdAt?: string | null;
  verified: boolean;
  phoneVerified: boolean;
  listings: Array<Record<string, unknown>>;
  placeholder?: boolean;
}) {
  const memberSince = formatMemberSince(createdAt);
  const place = [city, state].filter(Boolean).join(', ');
  return (
    <main className="container">
      {placeholder && <p className="placeholder-banner">Placeholder profile. This member and these cars are not real.</p>}
      <div className="pagehead">
        <h1>{name}</h1>
        <p>{sellerType === 'dealer' ? 'Dealer' : 'Private seller'}{place ? ` · ${place}` : ''}{memberSince ? ` · Member since ${memberSince}` : ''}</p>
        <SellerBadges verified={verified} phoneVerified={phoneVerified} />
        <p className="muted">Sellers confirm an email address before they can post. Verified and phone-verified badges are turned on by an admin.</p>
      </div>
      <section className="section">
        <h2>LISTING <span className="lime">HISTORY</span></h2>
        {!listings.length && <div className="panel empty"><h2>No public listings</h2><p>Active and sold cars from this seller will show here.</p></div>}
        <div className="cards">
          {listings.map((listing) => {
            const photos = listing.listing_photos as { storage_path: string; sort_order: number }[] | undefined;
            const sold = listing.status === 'sold';
            return (
              <ListingCard
                key={String(listing.id)}
                id={String(listing.id)}
                title={listingTitle(listing)}
                engine={String(listing.engine ?? '')}
                miles={Number(listing.mileage).toLocaleString()}
                transmission={String(listing.transmission ?? '')}
                location={`${listing.city}, ${listing.state}`}
                price={formatUsd((sold ? listing.sold_price : listing.asking_price) as number)}
                image={placeholder ? PLACEHOLDER_PHOTO : (listingPhotoUrl(sortedPhotoPaths(photos)[0]) || PLACEHOLDER_PHOTO)}
                sold={sold}
                placeholder={placeholder}
                detail={sold ? 'Sold' : undefined}
              />
            );
          })}
        </div>
      </section>
      <p className="muted">Profiles on {SITE_NAME} do not show a phone number or email address.</p>
    </main>
  );
}
