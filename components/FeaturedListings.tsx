import ListingCard from '@/components/ListingCard';
import { getFeaturedListings } from '@/lib/featured-listings';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { listingPriceLabel } from '@/lib/pricing';
import { SAMPLE_LISTINGS } from '@/lib/sample-listings';
import { supabaseConfigured } from '@/lib/site';

export default async function FeaturedListings() {
  if (!supabaseConfigured()) {
    return (
      <>
        <p className="placeholder-banner">Placeholder cards for layout. These are not real cars for sale.</p>
        <div className="cards">
          {SAMPLE_LISTINGS.filter((listing) => listing.is_featured).map((listing) => (
            <ListingCard
              key={listing.id}
              id={listing.id}
              title={listingTitle(listing)}
              engine={listing.engine}
              miles={listing.mileage.toLocaleString('en-US')}
              transmission={listing.transmission}
              location={`${listing.city}, ${listing.state}`}
              price={formatUsd(listing.asking_price)}
              image={PLACEHOLDER_PHOTO}
              featured
              placeholder
            />
          ))}
        </div>
      </>
    );
  }

  const { listings, error } = await getFeaturedListings();

  if (error) {
    return (
      <div className="panel featured-empty">
        <h2>FEATURED LISTINGS <span className="lime">UNAVAILABLE</span></h2>
        <p className="muted">Listings could not be loaded just now. You can still browse the marketplace.</p>
        <div className="actions"><a className="textlink" href="/browse">Browse all</a></div>
      </div>
    );
  }

  if (!listings.length) {
    return (
      <div className="panel featured-empty">
        <h2>NO MUSTANGS <span className="lime">LISTED YET</span></h2>
        <p className="muted">Real cars for sale will show up here. Put yours in front of buyers for {listingPriceLabel()} a month.</p>
        <div className="actions">
          <a className="btn primary" href="/sell">List your Mustang</a>
          <a className="textlink" href="/browse">Browse all</a>
        </div>
      </div>
    );
  }

  return (
    <div className="cards">
      {listings.map((listing) => {
        const image = listingPhotoUrl(sortedPhotoPaths(listing.listing_photos)[0]) || PLACEHOLDER_PHOTO;
        return (
          <ListingCard
            key={listing.id}
            id={listing.id}
            title={listingTitle(listing)}
            engine={listing.engine || ''}
            miles={Number(listing.mileage).toLocaleString('en-US')}
            transmission={listing.transmission || ''}
            location={[listing.city, listing.state].filter(Boolean).join(', ')}
            price={formatUsd(listing.asking_price)}
            image={image}
            featured={Boolean(listing.is_featured)}
          />
        );
      })}
    </div>
  );
}
