import type { Metadata } from 'next';
import Header from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { formatSoldOn } from '@/lib/sale-price';
import { getSoldListings } from '@/lib/sold-listings';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Sold Mustangs',
  description: 'Mustangs that have sold on FordMustangForSale.com, newest first.',
  alternates: { canonical: '/sold' },
};

export default async function SoldPage() {
  const { listings, error } = await getSoldListings(48);
  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>SOLD <span className="lime">MUSTANGS</span></h1>
          <p>Cars that found a buyer. Sold listings stay on this page.</p>
        </div>
        {error && <div className="error">Sold listings could not be loaded.</div>}
        {!error && !listings.length && <div className="panel empty"><h2>No sold Mustangs yet</h2><p>When a seller marks a car sold, it shows up here with the sale price.</p></div>}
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
      </main>
    </>
  );
}
