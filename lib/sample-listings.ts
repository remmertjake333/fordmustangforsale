import type { GenerationId } from '@/lib/vehicle';

export type SampleListing = {
  id: string;
  year: number;
  year_half: boolean;
  generation: GenerationId;
  trim: string;
  body_style: string;
  engine: string;
  transmission: 'Manual' | 'Automatic';
  mileage: number;
  asking_price: number;
  city: string;
  state: string;
  zip: string;
  title_status: string;
  exterior_color: string;
  interior_color: string;
  description: string;
  equipment: string;
  modifications: string;
  history: string;
  seller_id: string;
  status: 'active';
  is_featured: boolean;
};

const note = 'PLACEHOLDER LISTING — not a real car and not for sale. Replace this copy and the photo before launch.';

export const SAMPLE_SELLER = {
  id: 'sample',
  display_name: 'Placeholder Seller',
  city: 'Austin',
  state: 'TX',
  seller_type: 'private',
  created_at: '2026-01-15T00:00:00.000Z',
  verified: true,
  phone_verified: false,
};

export const SAMPLE_LISTINGS: SampleListing[] = [
  {
    id: 'sample',
    year: 2018,
    year_half: false,
    generation: 's550',
    trim: 'GT',
    body_style: 'Fastback',
    engine: '5.0L V8',
    transmission: 'Manual',
    mileage: 42800,
    asking_price: 32900,
    city: 'Austin',
    state: 'TX',
    zip: '78701',
    title_status: 'Clean',
    exterior_color: 'Red',
    interior_color: 'Black',
    description: note,
    equipment: 'Placeholder equipment list. Cloth or leather, audio, and options would go here.',
    modifications: 'None on this placeholder.',
    history: 'Placeholder history. Real listings should describe ownership, accidents, and records.',
    seller_id: 'sample',
    status: 'active',
    is_featured: true,
  },
  {
    id: 'sample-1967',
    year: 1967,
    year_half: false,
    generation: '1st',
    trim: 'GT',
    body_style: 'Fastback',
    engine: '390 V8',
    transmission: 'Manual',
    mileage: 81200,
    asking_price: 68500,
    city: 'Nashville',
    state: 'TN',
    zip: '37201',
    title_status: 'Clean',
    exterior_color: 'Green',
    interior_color: 'Black',
    description: note,
    equipment: 'Placeholder.',
    modifications: 'Placeholder.',
    history: 'Placeholder.',
    seller_id: 'sample',
    status: 'active',
    is_featured: true,
  },
  {
    id: 'sample-1993',
    year: 1993,
    year_half: false,
    generation: 'fox',
    trim: 'SVT Cobra',
    body_style: 'Hatchback',
    engine: '5.0L V8',
    transmission: 'Manual',
    mileage: 96400,
    asking_price: 24900,
    city: 'Phoenix',
    state: 'AZ',
    zip: '85001',
    title_status: 'Clean',
    exterior_color: 'Teal',
    interior_color: 'Gray',
    description: note,
    equipment: 'Placeholder.',
    modifications: 'Placeholder.',
    history: 'Placeholder.',
    seller_id: 'sample',
    status: 'active',
    is_featured: false,
  },
  {
    id: 'sample-2024',
    year: 2024,
    year_half: false,
    generation: 's650',
    trim: 'Dark Horse',
    body_style: 'Coupe',
    engine: '5.0L V8',
    transmission: 'Manual',
    mileage: 6100,
    asking_price: 59900,
    city: 'Denver',
    state: 'CO',
    zip: '80202',
    title_status: 'Clean',
    exterior_color: 'Blue',
    interior_color: 'Black',
    description: note,
    equipment: 'Placeholder.',
    modifications: 'Placeholder.',
    history: 'Placeholder.',
    seller_id: 'sample',
    status: 'active',
    is_featured: true,
  },
];

export function filterSamples(params: Record<string, string | undefined>) {
  return SAMPLE_LISTINGS.filter((listing) => {
    if (params.year === '1964.5') {
      if (!(listing.year === 1964 && listing.year_half)) return false;
    } else if (params.year && listing.year !== Number(params.year)) return false;
    if (params.generation && listing.generation !== params.generation) return false;
    if (params.trim && listing.trim !== params.trim) return false;
    if (params.body && listing.body_style !== params.body) return false;
    if (params.transmission && listing.transmission !== params.transmission) return false;
    if (params.engine && listing.engine !== params.engine) return false;
    if (params.state && listing.state !== params.state.toUpperCase()) return false;
    if (params.maxPrice && listing.asking_price > Number(params.maxPrice)) return false;
    if (params.maxMileage && listing.mileage > Number(params.maxMileage)) return false;
    return true;
  });
}
