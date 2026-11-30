import ListingCard from '@/components/ListingCard';
import { getFeaturedListings } from '@/lib/featured-listings';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { supabaseConfigured } from '@/lib/site';

function emptyFeatured() {
  return (
    <div className="panel featured-empty">
      <h2>BE THE FIRST TO <span className="lime">LIST YOUR MUSTANG</span></h2>
      <p className="muted">No cars are listed yet. A real listing shows up here after a seller publishes one.</p>
      <div className="actions">
        <a className="btn primary" href="/sell">Sell your Mustang</a>
        <a className="textlink" href="/browse">Browse all</a>
      </div>
    </div>
  );
}

export default async function FeaturedListings() {
  if (!supabaseConfigured()) return emptyFeatured();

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

  if (!listings.length) return emptyFeatured();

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
