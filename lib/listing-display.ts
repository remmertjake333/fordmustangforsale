import { SITE_NAME } from './site.ts';
import { formatModelYear, generationLabel } from './vehicle.ts';

export type ListingTitleInput = {
  year?: string | number | null;
  year_half?: boolean | null;
  trim?: string | null;
  body_style?: string | null;
};

/** Public listing name. Year, trim, and body style build it. There is no separate title column. */
export function listingTitle(input: ListingTitleInput) {
  const year = formatModelYear(input.year, input.year_half);
  const parts = [year, 'Ford Mustang', String(input.trim ?? '').trim(), String(input.body_style ?? '').trim()];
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
  generation?: string | null;
  transmission?: string | null;
  asking_price?: number | string | null;
  city?: string | null;
  state?: string | null;
}) {
  const title = listingTitle(listing);
  const engine = String(listing.engine ?? '').trim();
  const generation = generationLabel(listing.generation);
  const transmission = String(listing.transmission ?? '').trim();
  const price = formatUsd(listing.asking_price);
  const place = [listing.city, listing.state].filter(Boolean).join(', ');
  const details = [generation, engine, transmission].filter(Boolean).join(', ');
  const detailPhrase = details ? ` (${details})` : '';
  const pricePhrase = price ? ` for ${price}` : '';
  const placePhrase = place ? ` in ${place}` : '';
  return `${title}${detailPhrase}${pricePhrase}${placePhrase}. See photos and contact the seller on ${SITE_NAME}.`;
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

export function formatMemberSince(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export const PLACEHOLDER_PHOTO = '/images/placeholder-listing.svg';
