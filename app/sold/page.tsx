import type { Metadata } from 'next';
import Header from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths } from '@/lib/listing-display';
import { formatSoldOn } from '@/lib/sale-price';
import { getSoldListings } from '@/lib/sold-listings';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Sold Ford Excursions',
  description: 'Ford Excursions that have sold on FordExcursionForSale.com, newest first.',
  alternates: { canonical: '/sold' },
};

export default async function SoldPage() {
  const { listings, error } = await getSoldListings(48);
  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>SOLD <span className="lime">EXCURSIONS</span></h1>
          <p>Trucks that found a buyer. Sold listings stay on this page.</p>
        </div>
        {error && <div className="error">Sold listings could not be loaded.</div>}
        {!error && !listings.length && <div className="panel empty"><h2>No sold Excursions yet</h2><p>When a seller marks a truck sold, it will show up here with the sale price.</p></div>}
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
              image={listingPhotoUrl(sortedPhotoPaths(listing.listing_photos)[0]) || '/excursion-placeholder.svg'}
            />
          ))}
        </div>
      </main>
    </>
  );
}
