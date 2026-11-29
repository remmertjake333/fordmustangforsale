export const MODEL_YEAR_MIN = 1964;

export const GENERATIONS = [
  { id: '1st', label: '1st gen', years: '1964½–1973', from: 1964, to: 1973 },
  { id: 'mustang-ii', label: 'Mustang II', years: '1974–1978', from: 1974, to: 1978 },
  { id: 'fox', label: 'Fox body', years: '1979–1993', from: 1979, to: 1993 },
  { id: 'sn95', label: 'SN95', years: '1994–1998', from: 1994, to: 1998 },
  { id: 'new-edge', label: 'New Edge', years: '1999–2004', from: 1999, to: 2004 },
  { id: 's197', label: 'S197', years: '2005–2014', from: 2005, to: 2014 },
  { id: 's550', label: 'S550', years: '2015–2023', from: 2015, to: 2023 },
  { id: 's650', label: 'S650', years: '2024+', from: 2024, to: 2100 },
] as const;

export type GenerationId = (typeof GENERATIONS)[number]['id'];

export const TRIM_OPTIONS = [
  'Base',
  'I4',
  'EcoBoost',
  'V6',
  'GT',
  'Mach 1',
  'Boss 302',
  'Boss 429',
  'Shelby GT350',
  'Shelby GT500',
  'Bullitt',
  'Cobra',
  'SVT Cobra',
  'Dark Horse',
  'Saleen',
  'Roush',
] as const;

export const BODY_STYLES = ['Coupe', 'Fastback', 'Convertible', 'Hatchback'] as const;
export const TRANSMISSION_OPTIONS = ['Manual', 'Automatic'] as const;
export const TITLE_STATUSES = ['Clean', 'Rebuilt', 'Salvage', 'Lien'] as const;

export const ENGINE_OPTIONS = [
  '170 I6',
  '200 I6',
  '2.3L I4',
  '2.3L Turbo I4',
  '2.3L EcoBoost',
  '3.8L V6',
  '3.7L V6',
  '4.0L V6',
  '260 V8',
  '289 V8',
  '302 V8',
  '351 V8',
  '390 V8',
  '428 V8',
  '429 V8',
  '4.6L V8',
  '5.0L V8',
  '5.2L V8',
  '5.4L Supercharged V8',
  '5.8L V8',
] as const;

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

export function modelYearMax() {
  return new Date().getUTCFullYear() + 1;
}

export function formatModelYear(year: string | number | null | undefined, yearHalf?: boolean | null) {
  const value = Number(year);
  if (!Number.isInteger(value)) return String(year ?? '').trim();
  if (value === 1964 && yearHalf) return '1964½';
  return String(value);
}

export function yearValueFromParts(year: string | number | null | undefined, yearHalf?: boolean | null) {
  const value = Number(year);
  if (!Number.isInteger(value)) return '';
  if (value === 1964 && yearHalf) return '1964.5';
  return String(value);
}

export function parseYearValue(value: string) {
  const text = value.trim();
  if (text === '1964.5' || text === '1964½' || text === '1964.5') {
    return { year: 1964, yearHalf: true };
  }
  const year = Number(text);
  if (!Number.isInteger(year)) return null;
  return { year, yearHalf: false };
}

export function generationForYear(year: number): GenerationId | '' {
  const match = GENERATIONS.find((generation) => year >= generation.from && year <= generation.to);
  return match?.id ?? '';
}

export function generationLabel(id: string | null | undefined) {
  return GENERATIONS.find((generation) => generation.id === id)?.label ?? '';
}

export function modelYearChoices() {
  const choices: { value: string; label: string }[] = [];
  for (let year = modelYearMax(); year >= 1965; year -= 1) {
    choices.push({ value: String(year), label: String(year) });
  }
  choices.push({ value: '1964.5', label: '1964½' });
  choices.push({ value: '1964', label: '1964' });
  return choices;
}

export function canonicalTransmission(value: string) {
  const text = value.trim().toLowerCase();
  if (!text) return '';
  if (text === 'manual' || text.includes('manual') || text === 'stick' || text === 'mt') return 'Manual';
  if (text === 'automatic' || text === 'auto' || text.includes('automatic') || text.endsWith(' auto') || text === 'at') return 'Automatic';
  return '';
}

export function canonicalState(value: string) {
  const text = value.trim();
  if (!text) return '';
  const upper = text.toUpperCase();
  if (US_STATES.some(([code]) => code === upper)) return upper;
  const byName = US_STATES.find(([, name]) => name.toLowerCase() === text.toLowerCase());
  return byName ? byName[0] : text;
}

export function splitChoice(value: string, options: readonly string[]) {
  const text = value.trim();
  const match = options.find((option) => option.toLowerCase() === text.toLowerCase());
  if (match) return { choice: match, other: '' };
  if (!text) return { choice: '', other: '' };
  return { choice: 'Other', other: text };
}

export function withCurrentOption(options: readonly string[], current: string) {
  const value = current.trim();
  if (!value || options.includes(value)) return [...options];
  return [value, ...options];
}

export type VehicleDraft = {
  yearValue: string;
  trimChoice: string;
  trimOther: string;
  bodyStyle: string;
  engineChoice: string;
  engineOther: string;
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
    yearValue: '',
    trimChoice: '',
    trimOther: '',
    bodyStyle: '',
    engineChoice: '',
    engineOther: '',
    transmission: '',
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

export function trimValue(draft: VehicleDraft) {
  if (draft.trimChoice === 'Other') return draft.trimOther.trim();
  return draft.trimChoice.trim();
}

export function engineValue(draft: VehicleDraft) {
  if (draft.engineChoice === 'Other') return draft.engineOther.trim();
  return draft.engineChoice.trim();
}

export function draftFromListing(listing: Record<string, unknown>): VehicleDraft {
  const trim = splitChoice(String(listing.trim ?? ''), TRIM_OPTIONS);
  const engine = splitChoice(String(listing.engine ?? ''), ENGINE_OPTIONS);
  const body = String(listing.body_style ?? '');
  const title = String(listing.title_status ?? '');
  return {
    yearValue: yearValueFromParts(listing.year as string | number | null, Boolean(listing.year_half)),
    trimChoice: trim.choice,
    trimOther: trim.other,
    bodyStyle: (BODY_STYLES as readonly string[]).includes(body) ? body : body,
    engineChoice: engine.choice,
    engineOther: engine.other,
    transmission: canonicalTransmission(String(listing.transmission ?? '')),
    mileage: listing.mileage == null ? '' : String(listing.mileage),
    exterior_color: String(listing.exterior_color ?? ''),
    interior_color: String(listing.interior_color ?? ''),
    vin: String(listing.vin ?? ''),
    asking_price: listing.asking_price == null ? '' : String(listing.asking_price),
    city: String(listing.city ?? ''),
    state: canonicalState(String(listing.state ?? '')),
    zip: String(listing.zip ?? ''),
    title_status: title || 'Clean',
  };
}

export function listingColumns(draft: VehicleDraft) {
  const parsed = parseYearValue(draft.yearValue);
  const year = parsed?.year ?? NaN;
  return {
    year,
    year_half: Boolean(parsed?.yearHalf),
    generation: Number.isInteger(year) ? generationForYear(year) : '',
    trim: trimValue(draft),
    body_style: draft.bodyStyle,
    engine: engineValue(draft),
    transmission: canonicalTransmission(draft.transmission),
    mileage: Number(draft.mileage),
    exterior_color: draft.exterior_color.trim(),
    interior_color: draft.interior_color.trim() || null,
    vin: draft.vin.trim() || null,
    asking_price: Number(draft.asking_price),
    city: draft.city.trim(),
    state: canonicalState(draft.state),
    zip: draft.zip.trim() || null,
    title_status: draft.title_status.trim(),
  };
}

export function vehicleError(draft: VehicleDraft) {
  const parsed = parseYearValue(draft.yearValue);
  const max = modelYearMax();
  if (!parsed || parsed.year < MODEL_YEAR_MIN || parsed.year > max || (parsed.yearHalf && parsed.year !== 1964)) {
    return `Enter a model year from 1964½ through ${max}.`;
  }
  if (!generationForYear(parsed.year)) return 'That model year does not match a Mustang generation.';
  if (!trimValue(draft)) return draft.trimChoice === 'Other' ? 'Enter the trim or package.' : 'Select a trim or package.';
  if (!(BODY_STYLES as readonly string[]).includes(draft.bodyStyle)) return 'Select a body style.';
  if (!engineValue(draft)) return draft.engineChoice === 'Other' ? 'Enter the engine.' : 'Select an engine.';
  if (!canonicalTransmission(draft.transmission)) return 'Select a manual or automatic transmission.';
  const mileage = Number(draft.mileage);
  if (!draft.mileage.trim() || !Number.isInteger(mileage) || mileage < 0) return 'Enter mileage as a whole number.';
  if (!draft.exterior_color.trim()) return 'Exterior color is required.';
  const price = Number(draft.asking_price);
  if (!draft.asking_price.trim() || !Number.isFinite(price) || price < 0) return 'Enter an asking price.';
  if (!draft.city.trim()) return 'City is required.';
  if (!draft.state.trim() || !US_STATES.some(([code]) => code === canonicalState(draft.state))) return 'Select a state.';
  if (!draft.title_status.trim()) return 'Title status is required.';
  return null;
}
