import type { Metadata } from 'next';
import Header from '@/components/Header';
import InquiryForm from '@/components/InquiryForm';
import ServiceRequestButtons from '@/components/ServiceRequestButtons';
import MarkSoldDialog from '@/components/MarkSoldDialog';
import { formatSoldOn } from '@/lib/sale-price';
import FavoriteButton from '@/components/FavoriteButton';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { formatUsd, listingDocumentTitle, listingMetaDescription, listingPhotoUrl, listingTitle, sortedPhotoPaths } from '@/lib/listing-display';

type ListingPhoto = { id: string; storage_path: string; sort_order: number };
type PublicListing = {
  id: string;
  year: number;
  trim: string;
  engine: string;
  drivetrain: string;
  transmission: string;
  mileage: number;
  asking_price: number;
  city: string;
  state: string;
  zip: string | null;
  description: string | null;
  equipment: string | null;
  modifications: string | null;
  history: string | null;
  seller_id: string;
  status: string;
  sold_price: number | null;
  sold_at: string | null;
  listing_photos: ListingPhoto[] | null;
};

async function getPublicListing(id: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('listings')
    .select('*, listing_photos(id,storage_path,sort_order)')
    .eq('id', id)
    .in('status', ['active', 'sold'])
    .maybeSingle();
  return { listing: data as PublicListing | null, error };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { listing } = await getPublicListing(id);
  if (!listing) return { title: 'Listing not found', robots: { index: false, follow: false } };
  const title = listingDocumentTitle(listing);
  const description = listingMetaDescription(listing);
  const image = listingPhotoUrl(sortedPhotoPaths(listing.listing_photos)[0]);
  return {
    title,
    description,
    alternates: { canonical: `/listing/${id}` },
    openGraph: {
      title: `${title} | FordExcursionForSale.com`,
      description,
      type: 'website',
      url: `/listing/${id}`,
      images: image ? [{ url: image, alt: listingTitle(listing) }] : undefined,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function Listing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { listing, error } = await getPublicListing(id);
  if (error || !listing) {
    return (
      <>
        <Header />
        <main className="container">
          <div className="pagehead">
            <h1>LISTING <span className="lime">NOT FOUND</span></h1>
            <p>This Excursion may have been sold, paused, or removed.</p>
            <a className="btn primary" href="/browse">BACK TO EXCURSIONS</a>
          </div>
        </main>
      </>
    );
  }
  const urls = sortedPhotoPaths(listing.listing_photos).map((path) => listingPhotoUrl(path)).filter(Boolean);
  const hero = urls[0] || '/excursion-placeholder.svg';
  const title = listingTitle(listing);
  const sold = listing.status === 'sold';
  const { data: seller } = await supabase.from('public_seller_profiles').select('display_name,city,state,seller_type,avatar_url,created_at').eq('id', listing.seller_id).maybeSingle();
  const { data: { user } } = await supabase.auth.getUser();
  let contact = { name: '', email: user?.email ?? '', phone: '' };
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('display_name,phone').eq('id', user.id).maybeSingle();
    contact = { name: profile?.display_name ?? '', email: user.email ?? '', phone: profile?.phone ?? '' };
  }

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead listingtop">
          <a href="/browse">← Back to Search Results</a>
          <div><FavoriteButton listingId={listing.id} /><span className="muted"> · Share · Report Listing</span></div>
        </div>
        <div className="listing-layout">
          <section>
            <div className="gallery"><img src={hero} alt={title} /></div>
            {urls.length > 1 && <div className="thumbs">{urls.slice(0, 8).map((url, i) => <img key={url} src={url} alt={`${title} photo ${i + 1}`} />)}</div>}
            {sold && (
              <div className="sold-banner">
                <strong>SOLD</strong>
                <span>Sold for {formatUsd(listing.sold_price)}{listing.sold_at ? ` on ${formatSoldOn(listing.sold_at)}` : ''}.</span>
              </div>
            )}
            <div className="panel listing-summary">
              <h1>{title.toUpperCase()}</h1>
              <h2>{listing.engine}</h2>
              <div className="statgrid">
                <div className="stat">{Number(listing.mileage).toLocaleString()} mi</div>
                <div className="stat">{listing.engine}</div>
                <div className="stat">{listing.transmission}</div>
                <div className="stat">{listing.drivetrain}</div>
              </div>
            </div>
            <div className="panel contentpanel">
              <h2>DESCRIPTION</h2>
              <p>{listing.description || 'The seller has not added a description yet.'}</p>
              {listing.equipment && <><h3>EQUIPMENT</h3><p>{listing.equipment}</p></>}
              {listing.modifications && <><h3>MODIFICATIONS</h3><p>{listing.modifications}</p></>}
              {listing.history && <><h3>HISTORY</h3><p>{listing.history}</p></>}
            </div>
          </section>
          <aside className="panel sidebar">
            <div className="price">{sold ? formatUsd(listing.sold_price) : formatUsd(listing.asking_price)}</div>
            {sold && <p className="muted">Sale price{listing.sold_at ? ` · ${formatSoldOn(listing.sold_at)}` : ''}</p>}
            <p>📍 {listing.city}, {listing.state} {listing.zip || ''}</p>
            {!sold && <InquiryForm listingId={listing.id} sellerId={listing.seller_id} />}
            {!sold && <ServiceRequestButtons listingId={listing.id} listingLabel={title} contact={contact} />}
            {user?.id === listing.seller_id && listing.status === 'active' && <div style={{ marginTop: 10 }}><MarkSoldDialog listingId={listing.id} label={title} /></div>}
            <hr style={{ borderColor: '#333', margin: '24px 0' }} />
            <h2>SELLER INFORMATION</h2>
            <p><strong>{seller?.display_name || 'Excursion Seller'}</strong></p>
            <p className="muted">{seller?.city || listing.city}, {seller?.state || listing.state} · {seller?.seller_type === 'dealer' ? 'Dealer' : 'Private Seller'}</p>
            <div className="trustbox">✓ Buyer-focused marketplace<br />✓ Seller information protected<br />✓ Inspection & transportation available</div>
          </aside>
        </div>
      </main>
    </>
  );
}
