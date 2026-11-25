import assert from 'node:assert/strict';
import { isObviousTestListing } from '../lib/featured-listings.ts';
import { parseServiceRequest } from '../lib/service-requests.ts';
import { parseSalePrice } from '../lib/sale-price.ts';
import { listingDocumentTitle, listingMetaDescription, listingTitle } from '../lib/listing-display.ts';
import { authCallbackUrl, safeInternalPath } from '../lib/navigation.ts';
import { canonicalDrivetrain, canonicalState, canonicalTransmission, drivetrainFilterValues, draftFromListing, engineValue, splitEngine, vehicleError, emptyVehicleDraft } from '../lib/vehicle.ts';

assert.equal(listingTitle({ year: 2003, trim: 'Limited', drivetrain: '4x4' }), '2003 Ford Excursion Limited 4x4');
assert.equal(listingTitle({ year: 2003, trim: 'Limited', drivetrain: '4WD' }), '2003 Ford Excursion Limited 4x4');
assert.equal(listingTitle({ year: 2003, trim: 'Limited', drivetrain: '4x2' }), '2003 Ford Excursion Limited');
assert.equal(listingTitle({ year: 2003, trim: 'Limited', drivetrain: '4x4' }).toUpperCase(), '2003 FORD EXCURSION LIMITED 4X4');

const title = listingDocumentTitle({ year: 2003, trim: 'Limited', drivetrain: '4x4', engine: '7.3L Power Stroke Diesel', asking_price: 18500, city: 'Dallas', state: 'TX' });
assert.equal(title, '2003 Ford Excursion Limited 4x4 · 7.3L Power Stroke Diesel · $18,500 · Dallas, TX');
assert.match(listingMetaDescription({ year: 2003, trim: 'Limited', drivetrain: '4x2', engine: '5.4L V8', asking_price: 9000, city: 'Austin', state: 'TX' }), /5\.4L V8/);
assert.match(listingMetaDescription({ year: 2003, trim: 'Limited', drivetrain: '4x2', engine: '5.4L V8', asking_price: 9000, city: 'Austin', state: 'TX' }), /Austin, TX/);

assert.equal(canonicalDrivetrain('4WD'), '4x4');
assert.equal(canonicalDrivetrain('2WD'), '4x2');
assert.equal(canonicalDrivetrain('AWD'), 'AWD');
assert.deepEqual(drivetrainFilterValues('4x4'), drivetrainFilterValues('4WD'));
assert.ok(drivetrainFilterValues('4x4')?.includes('4WD'));
assert.equal(canonicalState('Texas'), 'TX');
assert.equal(canonicalState('tx'), 'TX');
assert.equal(canonicalState('Ontario'), 'Ontario');
assert.equal(canonicalTransmission('auto'), 'Automatic');
assert.equal(canonicalTransmission('5-speed manual'), '5-speed manual');
assert.deepEqual(splitEngine('6.0L Power Stroke Diesel'), { engineChoice: '6.0L Power Stroke Diesel', engineOther: '' });
assert.deepEqual(splitEngine('7.3 Powerstroke, studded'), { engineChoice: 'Other', engineOther: '7.3 Powerstroke, studded' });

const custom = draftFromListing({ year: 2003, trim: 'XLT', engine: '7.3 Powerstroke, studded', drivetrain: '4WD', transmission: 'Manual', mileage: 1000, exterior_color: 'White', asking_price: 10, city: 'Dallas', state: 'Texas', title_status: 'Clean' });
assert.equal(custom.engineChoice, 'Other');
assert.equal(engineValue(custom), '7.3 Powerstroke, studded');
assert.equal(custom.drivetrain, '4x4');
assert.equal(custom.state, 'TX');
assert.equal(custom.transmission, 'Manual');
assert.equal(vehicleError(custom), null);

const blank = emptyVehicleDraft();
blank.transmission = '';
assert.match(vehicleError(blank) || '', /model year/);

assert.equal(safeInternalPath('https://evil.test', '/dashboard'), '/dashboard');
assert.equal(safeInternalPath('//evil.test', '/dashboard'), '/dashboard');
assert.equal(safeInternalPath('/sell/success?listing_id=abc', '/dashboard'), '/sell/success?listing_id=abc');
assert.equal(authCallbackUrl('https://www.fordexcursionforsale.com'), 'https://www.fordexcursionforsale.com/auth/callback?next=%2Fdashboard%3Fconfirmed%3D1');

assert.equal(isObviousTestListing({ asking_price: 1, description: 'A real truck' }), true);
assert.equal(isObviousTestListing({ asking_price: 99.99, description: null }), true);
assert.equal(isObviousTestListing({ asking_price: 100, description: 'TEST LISTING - do not buy' }), true);
assert.equal(isObviousTestListing({ asking_price: 45000, description: 'this is a test listing' }), true);
assert.equal(isObviousTestListing({ asking_price: 45000, description: 'CLEAN' }), false);
assert.equal(isObviousTestListing({ asking_price: 10000, description: null }), false);
assert.equal(listingTitle({ year: 2002, trim: 'LIMITED', drivetrain: '4x4' }), '2002 Ford Excursion LIMITED 4x4');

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
console.log('display and vehicle rules ok');
