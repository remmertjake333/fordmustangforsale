import FavoriteButton from '@/components/FavoriteButton';
import InquiryForm from '@/components/InquiryForm';
import MarkSoldDialog from '@/components/MarkSoldDialog';
import ReportListingButton from '@/components/ReportListingButton';
import SellerBadges from '@/components/SellerBadges';
import ServiceRequestButtons from '@/components/ServiceRequestButtons';
import { formatUsd, formatMemberSince, listingTitle, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { formatSoldOn } from '@/lib/sale-price';
import { generationLabel } from '@/lib/vehicle';

export type ListingViewData = {
  id: string;
  year: number;
  year_half?: boolean | null;
  generation?: string | null;
  trim: string;
  body_style?: string | null;
  engine: string;
  transmission: string;
  mileage: number;
  asking_price: number;
  city: string;
  state: string;
  zip?: string | null;
  title_status?: string | null;
  exterior_color?: string | null;
  description?: string | null;
  equipment?: string | null;
  modifications?: string | null;
  history?: string | null;
  seller_id: string;
  status: string;
  sold_price?: number | null;
  sold_at?: string | null;
};

export type SellerViewData = {
  id: string;
  display_name?: string | null;
  city?: string | null;
  state?: string | null;
  seller_type?: string | null;
  created_at?: string | null;
  verified?: boolean | null;
  phone_verified?: boolean | null;
} | null;

export default function ListingView({
  listing,
  seller,
  photos,
  viewerId,
  contact,
  placeholder = false,
}: {
  listing: ListingViewData;
  seller: SellerViewData;
  photos: string[];
  viewerId?: string | null;
  contact: { name: string; email: string; phone: string };
  placeholder?: boolean;
}) {
  const hero = photos[0] || PLACEHOLDER_PHOTO;
  const title = listingTitle(listing);
  const sold = listing.status === 'sold';
  const memberSince = formatMemberSince(seller?.created_at);
  const generation = generationLabel(listing.generation);

  return (
    <main className="container">
      {placeholder && <p className="placeholder-banner">Placeholder listing for layout. This car is not for sale.</p>}
      <div className="pagehead listingtop">
        <a href="/browse">← Back to search</a>
        <div className="listing-tools">
          <FavoriteButton listingId={listing.id} />
          <ReportListingButton listingId={listing.id} />
        </div>
      </div>
      <div className="listing-layout">
        <section>
          <div className="gallery"><img src={hero} alt={placeholder ? `Placeholder photo for ${title}` : title} /></div>
          {photos.length > 1 && <div className="thumbs">{photos.slice(0, 8).map((url, i) => <img key={url} src={url} alt={`${title} photo ${i + 1}`} />)}</div>}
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
              <div className="stat"><span>{Number(listing.mileage).toLocaleString()} mi</span><small>Mileage</small></div>
              <div className="stat"><span>{listing.transmission}</span><small>Transmission</small></div>
              <div className="stat"><span>{listing.body_style || '—'}</span><small>Body</small></div>
              <div className="stat"><span>{generation || '—'}</span><small>Generation</small></div>
            </div>
            <p className="muted">Title status: {listing.title_status || 'Not listed'}{listing.exterior_color ? ` · ${listing.exterior_color}` : ''}</p>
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
          <p>{listing.city}, {listing.state} {listing.zip || ''}</p>
          {!sold && !placeholder && <InquiryForm listingId={listing.id} sellerId={listing.seller_id} />}
          {!sold && !placeholder && <ServiceRequestButtons listingId={listing.id} listingLabel={title} contact={contact} />}
          {placeholder && <p className="muted">Contact stays off on this placeholder.</p>}
          {viewerId && viewerId === listing.seller_id && listing.status === 'active' && (
            <div style={{ marginTop: 10 }}><MarkSoldDialog listingId={listing.id} label={title} /></div>
          )}
          <hr style={{ borderColor: '#343842', margin: '24px 0' }} />
          <h2>SELLER</h2>
          <p><strong><a href={`/seller/${seller?.id || listing.seller_id}`}>{seller?.display_name || 'Mustang seller'}</a></strong></p>
          <SellerBadges verified={Boolean(seller?.verified)} phoneVerified={Boolean(seller?.phone_verified)} />
          <p className="muted">{seller?.city || listing.city}, {seller?.state || listing.state} · {seller?.seller_type === 'dealer' ? 'Dealer' : 'Private seller'}</p>
          {memberSince && <p className="muted">Member since {memberSince}</p>}
          <div className="trustbox">
            Email confirmation is required before a listing can be posted.<br />
            A verified badge is turned on by an admin.<br />
            You can report this listing for review.
          </div>
        </aside>
      </div>
    </main>
  );
}
