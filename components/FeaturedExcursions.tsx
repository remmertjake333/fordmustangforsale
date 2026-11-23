import ListingCard from '@/components/ListingCard';
import { getFeaturedListings } from '@/lib/featured-listings';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths } from '@/lib/listing-display';

export default async function FeaturedExcursions() {
  const { listings, error } = await getFeaturedListings();

  if (error) {
    return (
      <div className="panel featured-empty">
        <h2>FEATURED LISTINGS <span className="lime">UNAVAILABLE</span></h2>
        <p className="muted">Excursions could not be loaded just now. You can still browse the full marketplace.</p>
        <div className="actions"><a className="textlink" href="/browse">Browse all</a></div>
      </div>
    );
  }

  if (!listings.length) {
    return (
      <div className="panel featured-empty">
        <h2>NO EXCURSIONS <span className="lime">LISTED YET</span></h2>
        <p className="muted">Real Excursions for sale will show up here. Put yours in front of buyers for $29 a month.</p>
        <div className="actions">
          <a className="btn primary" href="/sell">List your Excursion for $29/month</a>
          <a className="textlink" href="/browse">Browse all</a>
        </div>
      </div>
    );
  }

  return (
    <div className="cards">
      {listings.map((listing) => {
        const image = listingPhotoUrl(sortedPhotoPaths(listing.listing_photos)[0]) || '/excursion-placeholder.svg';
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
          />
        );
      })}
    </div>
  );
}
