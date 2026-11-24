import { cleanText, isEmail, isUuid } from './validation.ts';

export type ServiceType = 'transport' | 'inspection';
export type ServiceStatus = 'new' | 'handled';

export type ServiceDetails = {
  pickup?: string;
  dropoff?: string;
  preferred_date?: string;
  preferred_window?: string;
  location?: string;
  notes?: string;
};

const WINDOWS = ['Morning (8am–12pm)', 'Afternoon (12pm–5pm)', 'Evening (5pm–8pm)', 'Flexible'];

export function isPhone(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 && value.length <= 40;
}

export function isUpcomingDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const picked = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(picked.getTime())) return false;
  const now = new Date();
  const earliest = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1);
  return picked.getTime() >= earliest;
}

export function parseServiceRequest(body: Record<string, unknown>) {
  const type = body.type === 'transport' || body.type === 'inspection' ? body.type : null;
  const listingId = isUuid(body.listing_id) ? body.listing_id : '';
  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 200);
  const phone = cleanText(body.phone, 40);
  const notes = cleanText(body.notes, 2000);
  const honeypot = cleanText(body.fax_number, 200);

  if (honeypot) return { honeypot: true as const };
  if (!type) return { error: 'Choose transportation or an inspection.' };
  if (!listingId) return { error: 'This listing could not be attached.' };
  if (!name) return { error: 'Name is required.' };
  if (!isEmail(email)) return { error: 'Enter a valid email address.' };
  if (!isPhone(phone)) return { error: 'Enter a phone number.' };

  const details: ServiceDetails = {};
  if (notes) details.notes = notes;

  if (type === 'transport') {
    const pickup = cleanText(body.pickup, 200);
    const dropoff = cleanText(body.dropoff, 200);
    const preferredDate = cleanText(body.preferred_date, 20);
    if (!pickup) return { error: 'Pickup location is required.' };
    if (!dropoff) return { error: 'Drop-off location is required.' };
    if (!isUpcomingDate(preferredDate)) return { error: 'Choose a preferred date that is today or later.' };
    details.pickup = pickup;
    details.dropoff = dropoff;
    details.preferred_date = preferredDate;
  } else {
    const preferredDate = cleanText(body.preferred_date, 20);
    const preferredWindow = cleanText(body.preferred_window, 40);
    const location = cleanText(body.location, 300);
    if (!isUpcomingDate(preferredDate)) return { error: 'Choose a preferred date that is today or later.' };
    if (!WINDOWS.includes(preferredWindow)) return { error: 'Choose a time window.' };
    if (!location) return { error: 'Inspection location or notes are required.' };
    details.preferred_date = preferredDate;
    details.preferred_window = preferredWindow;
    details.location = location;
  }

  return { honeypot: false as const, type, listingId, name, email, phone, details };
}
