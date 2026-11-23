export const ENGINE_OPTIONS = [
  '5.4L V8',
  '6.8L V10',
  '7.3L Power Stroke Diesel',
  '6.0L Power Stroke Diesel',
] as const;

export const DRIVETRAIN_OPTIONS = ['4x2', '4x4'] as const;
export const TRANSMISSION_OPTIONS = ['Automatic'] as const;

export const US_STATES: readonly [string, string][] = [
  ['AL', 'Alabama'],
  ['AK', 'Alaska'],
  ['AZ', 'Arizona'],
  ['AR', 'Arkansas'],
  ['CA', 'California'],
  ['CO', 'Colorado'],
  ['CT', 'Connecticut'],
  ['DE', 'Delaware'],
  ['DC', 'District of Columbia'],
  ['FL', 'Florida'],
  ['GA', 'Georgia'],
  ['HI', 'Hawaii'],
  ['ID', 'Idaho'],
  ['IL', 'Illinois'],
  ['IN', 'Indiana'],
  ['IA', 'Iowa'],
  ['KS', 'Kansas'],
  ['KY', 'Kentucky'],
  ['LA', 'Louisiana'],
  ['ME', 'Maine'],
  ['MD', 'Maryland'],
  ['MA', 'Massachusetts'],
  ['MI', 'Michigan'],
  ['MN', 'Minnesota'],
  ['MS', 'Mississippi'],
  ['MO', 'Missouri'],
  ['MT', 'Montana'],
  ['NE', 'Nebraska'],
  ['NV', 'Nevada'],
  ['NH', 'New Hampshire'],
  ['NJ', 'New Jersey'],
  ['NM', 'New Mexico'],
  ['NY', 'New York'],
  ['NC', 'North Carolina'],
  ['ND', 'North Dakota'],
  ['OH', 'Ohio'],
  ['OK', 'Oklahoma'],
  ['OR', 'Oregon'],
  ['PA', 'Pennsylvania'],
  ['RI', 'Rhode Island'],
  ['SC', 'South Carolina'],
  ['SD', 'South Dakota'],
  ['TN', 'Tennessee'],
  ['TX', 'Texas'],
  ['UT', 'Utah'],
  ['VT', 'Vermont'],
  ['VA', 'Virginia'],
  ['WA', 'Washington'],
  ['WV', 'West Virginia'],
  ['WI', 'Wisconsin'],
  ['WY', 'Wyoming'],
];

const DRIVE_ALIASES: Record<string, string[]> = {
  '4x4': ['4x4', '4X4', '4WD', '4wd', '4-WD'],
  '4wd': ['4x4', '4X4', '4WD', '4wd', '4-WD'],
  '4x2': ['4x2', '4X2', '2WD', '2wd', '2-WD'],
  '2wd': ['4x2', '4X2', '2WD', '2wd', '2-WD'],
};

/** Browse filters accept the new select values and older free-text drivetrains. */
export function drivetrainFilterValues(value: string) {
  return DRIVE_ALIASES[value.trim().toLowerCase()] ?? null;
}

export function canonicalDrivetrain(value: string) {
  const compact = value.toLowerCase().replace(/[\s_-]/g, '');
  if (['4x4', '4wd', '4×4'].includes(compact)) return '4x4';
  if (['4x2', '2wd', 'rwd'].includes(compact)) return '4x2';
  return value.trim();
}

export function canonicalTransmission(value: string) {
  const text = value.trim();
  const lower = text.toLowerCase();
  if (!text) return 'Automatic';
  if (lower === 'automatic' || lower === 'auto' || lower.endsWith(' automatic')) return 'Automatic';
  return text;
}

export function canonicalState(value: string) {
  const text = value.trim();
  if (!text) return '';
  const upper = text.toUpperCase();
  if (US_STATES.some(([code]) => code === upper)) return upper;
  const byName = US_STATES.find(([, name]) => name.toLowerCase() === text.toLowerCase());
  return byName ? byName[0] : text;
}

export function splitEngine(value: string) {
  const text = value.trim();
  const match = ENGINE_OPTIONS.find((option) => option.toLowerCase() === text.toLowerCase());
  if (match) return { engineChoice: match, engineOther: '' };
  if (!text) return { engineChoice: '', engineOther: '' };
  return { engineChoice: 'Other', engineOther: text };
}

export function withCurrentOption(options: readonly string[], current: string) {
  const value = current.trim();
  if (!value || options.includes(value)) return [...options];
  return [value, ...options];
}

export type VehicleDraft = {
  year: string;
  trim: string;
  engineChoice: string;
  engineOther: string;
  drivetrain: string;
  transmission: string;
  mileage: string;
  exterior_color: string;
  interior_color: string;
  vin: string;
  asking_price: string;
  city: string;
  state: string;
  zip: string;
  title_status: string;
};

export function emptyVehicleDraft(): VehicleDraft {
  return {
    year: '',
    trim: '',
    engineChoice: '',
    engineOther: '',
    drivetrain: '',
    transmission: 'Automatic',
    mileage: '',
    exterior_color: '',
    interior_color: '',
    vin: '',
    asking_price: '',
    city: '',
    state: '',
    zip: '',
    title_status: 'Clean',
  };
}

export function draftFromListing(listing: Record<string, unknown>): VehicleDraft {
  const engine = splitEngine(String(listing.engine ?? ''));
  const transmission = canonicalTransmission(String(listing.transmission ?? ''));
  return {
    year: listing.year == null ? '' : String(listing.year),
    trim: String(listing.trim ?? ''),
    engineChoice: engine.engineChoice,
    engineOther: engine.engineOther,
    drivetrain: canonicalDrivetrain(String(listing.drivetrain ?? '')),
    transmission,
    mileage: listing.mileage == null ? '' : String(listing.mileage),
    exterior_color: String(listing.exterior_color ?? ''),
    interior_color: String(listing.interior_color ?? ''),
    vin: String(listing.vin ?? ''),
    asking_price: listing.asking_price == null ? '' : String(listing.asking_price),
    city: String(listing.city ?? ''),
    state: canonicalState(String(listing.state ?? '')),
    zip: String(listing.zip ?? ''),
    title_status: String(listing.title_status ?? ''),
  };
}

export function engineValue(draft: VehicleDraft) {
  if (draft.engineChoice === 'Other') return draft.engineOther.trim();
  return draft.engineChoice.trim();
}

export function vehicleError(draft: VehicleDraft) {
  const year = Number(draft.year);
  if (!draft.year.trim() || !Number.isInteger(year) || year < 2000 || year > 2026) {
    return 'Enter a model year from 2000 through 2026.';
  }
  if (!draft.trim.trim()) return 'Trim is required. It is used in the listing title.';
  if (!engineValue(draft)) return draft.engineChoice === 'Other' ? 'Enter the engine.' : 'Select an engine.';
  if (!draft.drivetrain) return 'Select a drivetrain.';
  if (!draft.transmission.trim()) return 'Select a transmission.';
  const mileage = Number(draft.mileage);
  if (!draft.mileage.trim() || !Number.isInteger(mileage) || mileage < 0) return 'Enter mileage as a whole number.';
  if (!draft.exterior_color.trim()) return 'Exterior color is required.';
  const price = Number(draft.asking_price);
  if (!draft.asking_price.trim() || !Number.isFinite(price) || price < 0) return 'Enter an asking price.';
  if (!draft.city.trim()) return 'City is required.';
  if (!draft.state.trim()) return 'Select a state.';
  if (!draft.title_status.trim()) return 'Title status is required.';
  return null;
}
