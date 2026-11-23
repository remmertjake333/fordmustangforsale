export type ListingTitleInput = {
  year?: string | number | null;
  trim?: string | null;
  drivetrain?: string | null;
};

export function isFourByFour(drivetrain: string | null | undefined) {
  const value = String(drivetrain ?? '').toLowerCase().replace(/[\s_-]/g, '');
  return value === '4x4' || value === '4wd' || value === '4×4';
}

/** Public listing name. There is no separate title column; year, trim, and 4x4 build it. */
export function listingTitle(input: ListingTitleInput) {
  const year = String(input.year ?? '').trim();
  const trim = String(input.trim ?? '').trim();
  const parts = [year, 'Ford Excursion', trim];
  if (isFourByFour(input.drivetrain)) parts.push('4x4');
  return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

export function formatUsd(value: number | string | null | undefined) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '';
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

export function listingDocumentTitle(listing: ListingTitleInput & {
  engine?: string | null;
  asking_price?: number | string | null;
  city?: string | null;
  state?: string | null;
}) {
  const place = [listing.city, listing.state].filter(Boolean).join(', ');
  return [listingTitle(listing), listing.engine, formatUsd(listing.asking_price), place].filter(Boolean).join(' · ');
}

export function listingMetaDescription(listing: ListingTitleInput & {
  engine?: string | null;
  asking_price?: number | string | null;
  city?: string | null;
  state?: string | null;
}) {
  const title = listingTitle(listing);
  const engine = String(listing.engine ?? '').trim();
  const price = formatUsd(listing.asking_price);
  const place = [listing.city, listing.state].filter(Boolean).join(', ');
  const enginePhrase = engine ? ` with the ${engine}` : '';
  const pricePhrase = price ? ` for ${price}` : '';
  const placePhrase = place ? ` in ${place}` : '';
  return `${title}${enginePhrase}${pricePhrase}${placePhrase}. See photos and contact the seller on FordExcursionForSale.com.`;
}

export function listingPhotoUrl(storagePath: string | null | undefined) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  if (!base || !storagePath) return '';
  const encoded = storagePath.split('/').map((part) => encodeURIComponent(part)).join('/');
  return `${base}/storage/v1/object/public/listing-photos/${encoded}`;
}

export function sortedPhotoPaths(photos: { storage_path: string; sort_order: number }[] | null | undefined) {
  return [...(photos ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((photo) => photo.storage_path);
}
