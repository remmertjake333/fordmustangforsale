import assert from 'node:assert/strict';
import { getPosts, getPublishedPosts, renderMarkdown } from '../lib/blog.ts';
import { isObviousTestListing } from '../lib/featured-listings.ts';
import { listingDocumentTitle, listingMetaDescription, listingTitle } from '../lib/listing-display.ts';
import { authCallbackUrl, safeInternalPath } from '../lib/navigation.ts';
import { parseServiceRequest } from '../lib/service-requests.ts';
import { chargedAmountCents, DEFAULT_LISTING_PRICE_CENTS } from '../lib/pricing.ts';
import { parseSalePrice } from '../lib/sale-price.ts';
import {
  canonicalState,
  canonicalTransmission,
  draftFromListing,
  emptyVehicleDraft,
  engineValue,
  formatModelYear,
  generationForYear,
  listingColumns,
  vehicleError,
} from '../lib/vehicle.ts';

assert.equal(formatModelYear(1964, true), '1964½');
assert.equal(formatModelYear(1964, false), '1964');
assert.equal(generationForYear(1964), '1st');
assert.equal(generationForYear(1976), 'mustang-ii');
assert.equal(generationForYear(1988), 'fox');
assert.equal(generationForYear(1996), 'sn95');
assert.equal(generationForYear(2001), 'new-edge');
assert.equal(generationForYear(2012), 's197');
assert.equal(generationForYear(2020), 's550');
assert.equal(generationForYear(2025), 's650');

assert.equal(listingTitle({ year: 1967, trim: 'GT', body_style: 'Fastback' }), '1967 Ford Mustang GT Fastback');
assert.equal(listingTitle({ year: 1964, year_half: true, trim: 'Base', body_style: 'Coupe' }), '1964½ Ford Mustang Base Coupe');
assert.equal(listingTitle({ year: 2024, trim: 'Dark Horse', body_style: 'Coupe' }).toUpperCase(), '2024 FORD MUSTANG DARK HORSE COUPE');

const title = listingDocumentTitle({ year: 2018, trim: 'GT', body_style: 'Fastback', engine: '5.0L V8', asking_price: 32900, city: 'Austin', state: 'TX' });
assert.equal(title, '2018 Ford Mustang GT Fastback · 5.0L V8 · $32,900 · Austin, TX');
const description = listingMetaDescription({ year: 2018, trim: 'GT', body_style: 'Fastback', generation: 's550', transmission: 'Manual', engine: '5.0L V8', asking_price: 32900, city: 'Austin', state: 'TX' });
assert.match(description, /5\.0L V8/);
assert.match(description, /Austin, TX/);
assert.match(description, /FordMustangForSale\.com/);

assert.equal(canonicalState('Texas'), 'TX');
assert.equal(canonicalState('tx'), 'TX');
assert.equal(canonicalState('Ontario'), 'Ontario');
assert.equal(canonicalTransmission('auto'), 'Automatic');
assert.equal(canonicalTransmission('5-speed manual'), 'Manual');
assert.equal(canonicalTransmission(''), '');

const custom = draftFromListing({
  year: 1993,
  year_half: false,
  trim: 'SVT Cobra',
  body_style: 'Hatchback',
  engine: '5.0L V8',
  transmission: 'Manual',
  mileage: 1000,
  exterior_color: 'Teal',
  asking_price: 24900,
  city: 'Dallas',
  state: 'Texas',
  title_status: 'Clean',
});
assert.equal(engineValue(custom), '5.0L V8');
assert.equal(custom.state, 'TX');
assert.equal(custom.transmission, 'Manual');
assert.equal(vehicleError(custom), null);
assert.equal(listingColumns(custom).generation, 'fox');
assert.equal(listingColumns(custom).body_style, 'Hatchback');

const half = emptyVehicleDraft();
Object.assign(half, custom, { yearValue: '1964.5', trimChoice: 'GT', bodyStyle: 'Convertible' });
assert.equal(vehicleError(half), null);
assert.equal(listingColumns(half).year, 1964);
assert.equal(listingColumns(half).year_half, true);
assert.equal(listingColumns(half).generation, '1st');

const blank = emptyVehicleDraft();
assert.match(vehicleError(blank) || '', /model year/);

assert.equal(safeInternalPath('https://evil.test', '/dashboard'), '/dashboard');
assert.equal(safeInternalPath('//evil.test', '/dashboard'), '/dashboard');
assert.equal(safeInternalPath('/sell/success?listing_id=abc', '/dashboard'), '/sell/success?listing_id=abc');
assert.equal(authCallbackUrl('https://www.fordmustangforsale.com'), 'https://www.fordmustangforsale.com/auth/callback?next=%2Fdashboard%3Fconfirmed%3D1');

assert.equal(isObviousTestListing({ asking_price: 1, description: 'A real car' }), true);
assert.equal(isObviousTestListing({ asking_price: 99.99, description: null }), true);
assert.equal(isObviousTestListing({ asking_price: 100, description: 'TEST LISTING - do not buy' }), true);
assert.equal(isObviousTestListing({ asking_price: 45000, description: 'this is a test listing' }), true);
assert.equal(isObviousTestListing({ asking_price: 45000, description: 'CLEAN' }), false);
assert.equal(isObviousTestListing({ asking_price: 10000, description: null }), false);

const posts = getPosts();
assert.equal(posts.length, 2);
assert.ok(posts.every((post) => !post.draft));
assert.equal(getPublishedPosts().length, 2);
assert.ok(posts.every((post) => post.image && post.image.startsWith('/images/')));
assert.match(renderMarkdown('Hello **DRAFT**'), /<strong>DRAFT<\/strong>/);
assert.match(renderMarkdown('<script>alert(1)</script>'), /&lt;script&gt;/);

const tomorrow = new Date();
tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
const day = tomorrow.toISOString().slice(0, 10);
const transport = parseServiceRequest({
  type: 'transport',
  listing_id: '71208c64-ee63-4d59-9f50-936c81235f6e',
  name: 'Ada',
  email: 'ada@example.com',
  phone: '(979) 555-0100',
  pickup: 'College Station, TX',
  dropoff: 'Dallas, TX',
  preferred_date: day,
  notes: 'Call first',
  company_website: '',
});
assert.equal('error' in transport, false);
assert.equal(parseServiceRequest({ fax_number: 'spam.example', type: 'transport' }).honeypot, true);
const bad = parseServiceRequest({ type: 'inspection', listing_id: 'not-an-id', name: 'A', email: 'nope', phone: '12' });
assert.match('error' in bad ? bad.error : '', /listing|email|phone/);
assert.equal(parseSalePrice('24500'), 24500);
assert.equal(parseSalePrice('$24,500.50'), 24500.5);
assert.equal(parseSalePrice('0'), null);
assert.equal(parseSalePrice('-5'), null);
assert.equal(parseSalePrice('nope'), null);

assert.equal(chargedAmountCents(0), 0);
assert.equal(chargedAmountCents('0'), 0);
assert.equal(chargedAmountCents(2900), 2900);
assert.equal(chargedAmountCents('2900'), 2900);
assert.equal(chargedAmountCents(29.4), 29);
assert.equal(chargedAmountCents(null), DEFAULT_LISTING_PRICE_CENTS);
assert.equal(chargedAmountCents(undefined), DEFAULT_LISTING_PRICE_CENTS);
assert.equal(chargedAmountCents(''), DEFAULT_LISTING_PRICE_CENTS);
assert.equal(chargedAmountCents('  '), DEFAULT_LISTING_PRICE_CENTS);
assert.equal(chargedAmountCents(Number.NaN), DEFAULT_LISTING_PRICE_CENTS);
assert.equal(chargedAmountCents(-1), DEFAULT_LISTING_PRICE_CENTS);
console.log('display and vehicle rules ok');
