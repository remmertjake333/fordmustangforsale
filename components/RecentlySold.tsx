import ListingCard from '@/components/ListingCard';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { formatSoldOn } from '@/lib/sale-price';
import { getSoldListings } from '@/lib/sold-listings';

export default async function RecentlySold({ limit = 4 }: { limit?: number }) {
  const { listings } = await getSoldListings(limit);
  if (!listings.length) return null;
  return (
    <section className="section">
      <div className="sectionhead">
        <h2>RECENTLY <span className="lime">SOLD</span></h2>
        <a className="btn secondary" href="/sold">VIEW ALL SOLD</a>
      </div>
      <div className="cards">
        {listings.map((listing) => (
          <ListingCard
            key={listing.id}
            id={listing.id}
            title={listingTitle(listing)}
            sold
            detail={listing.sold_at ? `Sold ${formatSoldOn(listing.sold_at)}` : 'Sold'}
            location={[listing.city, listing.state].filter(Boolean).join(', ')}
            price={formatUsd(listing.sold_price)}
            image={listingPhotoUrl(sortedPhotoPaths(listing.listing_photos)[0]) || PLACEHOLDER_PHOTO}
          />
        ))}
      </div>
    </section>
  );
}
