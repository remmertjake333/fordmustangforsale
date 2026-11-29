import Header from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import SearchForm from '@/components/SearchForm';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths, PLACEHOLDER_PHOTO } from '@/lib/listing-display';
import { filterSamples } from '@/lib/sample-listings';
import { supabaseConfigured } from '@/lib/site';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { parseYearValue } from '@/lib/vehicle';

const LISTING_COLUMNS = 'id,year,year_half,generation,trim,body_style,engine,transmission,mileage,asking_price,city,state,is_featured,listing_photos(storage_path,sort_order)';

export default async function Browse({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const placeholders = !supabaseConfigured();
  let listings: Array<Record<string, unknown>> = [];
  let error = false;
  let count = 0;

  if (placeholders) {
    listings = filterSamples(params);
    count = listings.length;
  } else {
    const supabase = await createSupabaseServerClient();
    let query = supabase.from('listings').select(LISTING_COLUMNS, { count: 'exact' }).eq('status', 'active').order('is_featured', { ascending: false }).order('published_at', { ascending: false });
    const year = params.year ? parseYearValue(params.year) : null;
    if (year) {
      query = query.eq('year', year.year).eq('year_half', year.yearHalf);
    }
    if (params.generation) query = query.eq('generation', params.generation);
    if (params.trim) query = query.eq('trim', params.trim);
    if (params.body) query = query.eq('body_style', params.body);
    if (params.transmission) query = query.eq('transmission', params.transmission);
    if (params.engine) query = query.eq('engine', params.engine);
    if (params.minPrice) query = query.gte('asking_price', Number(params.minPrice));
    if (params.maxPrice) query = query.lte('asking_price', Number(params.maxPrice));
    if (params.maxMileage) query = query.lte('mileage', Number(params.maxMileage));
    if (params.state) query = query.eq('state', params.state.toUpperCase());
    const result = await query;
    listings = result.data ?? [];
    error = Boolean(result.error);
    count = result.count ?? listings.length;
  }

  return (
    <>
      <Header />
      <main className="container">
        <div className="pagehead">
          <h1>FIND A <span className="lime">MUSTANG</span></h1>
          <p>Filter by generation, trim, body style, and transmission.</p>
        </div>
        <SearchForm params={params} />
        <section className="section">
          <div className="sectionbar">
            <h2>{count} <span className="lime">{count === 1 ? 'MUSTANG' : 'MUSTANGS'}</span></h2>
            <span className="muted">{placeholders ? 'Placeholder results' : 'Active listings'}</span>
          </div>
          {placeholders && <p className="placeholder-banner">These cards are placeholders for layout. They are not real cars for sale.</p>}
          {error && <div className="error">Unable to load listings. Check the Supabase configuration.</div>}
          {!error && !listings.length && (
            <div className="panel empty">
              <h2>No Mustangs found</h2>
              <p>Try a wider search, or check back when a new listing is published.</p>
              <a className="btn primary" href="/sell">SELL YOUR MUSTANG</a>
            </div>
          )}
          <div className="cards">
            {listings.map((listing) => {
              const photos = listing.listing_photos as { storage_path: string; sort_order: number }[] | undefined;
              const image = placeholders ? PLACEHOLDER_PHOTO : (listingPhotoUrl(sortedPhotoPaths(photos)[0]) || PLACEHOLDER_PHOTO);
              return (
                <ListingCard
                  key={String(listing.id)}
                  id={String(listing.id)}
                  title={listingTitle(listing)}
                  engine={String(listing.engine ?? '')}
                  miles={Number(listing.mileage).toLocaleString()}
                  transmission={String(listing.transmission ?? '')}
                  location={`${listing.city}, ${listing.state}`}
                  price={formatUsd(listing.asking_price as number)}
                  image={image}
                  featured={Boolean(listing.is_featured)}
                  placeholder={placeholders}
                />
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
