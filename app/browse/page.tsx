import Header from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import { formatUsd, listingPhotoUrl, listingTitle, sortedPhotoPaths } from '@/lib/listing-display';
import { drivetrainFilterValues } from '@/lib/vehicle';
import { createSupabaseServerClient } from '@/lib/supabase-server';

const years = ['','2006','2005','2004','2003','2002','2001','2000'];
const engines = ['','7.3L Power Stroke Diesel','6.0L Power Stroke Diesel','6.8L V10','5.4L V8'];
const drives = [
  { value: '', label: 'Any Drive' },
  { value: '4x4', label: '4x4' },
  { value: '4x2', label: '4x2' },
];
const trims = ['','Limited','Eddie Bauer','XLT'];

export default async function Browse({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  let query = supabase.from('listings').select('id,year,trim,engine,drivetrain,transmission,mileage,asking_price,city,state,is_featured,listing_photos(storage_path,sort_order)', { count:'exact' }).eq('status','active').order('is_featured',{ascending:false}).order('published_at',{ascending:false});
  if (params.year) query = query.eq('year', Number(params.year));
  if (params.engine) query = query.eq('engine', params.engine);
  if (params.drive) {
    const aliases = drivetrainFilterValues(params.drive);
    query = aliases ? query.in('drivetrain', aliases) : query.eq('drivetrain', params.drive);
  }
  if (params.trim) query = query.eq('trim', params.trim);
  if (params.minPrice) query = query.gte('asking_price', Number(params.minPrice));
  if (params.maxPrice) query = query.lte('asking_price', Number(params.maxPrice));
  if (params.maxMileage) query = query.lte('mileage', Number(params.maxMileage));
  if (params.state) query = query.eq('state', params.state.toUpperCase());
  const {data:listings,error,count} = await query;

  return <><Header/><main className="container">
    <div className="pagehead"><h1>FIND <span className="lime">EXCURSIONS</span></h1><p>Search Ford Excursions for sale nationwide.</p></div>
    <form className="searchbox" method="get">
      <div className="searchgrid">
        <select name="year" className="field" defaultValue={params.year||''}><option value="">Any Year</option>{years.slice(1).map(y=><option key={y} value={y}>{y}</option>)}</select>
        <select name="maxPrice" className="field" defaultValue={params.maxPrice||''}><option value="">Any Price</option><option value="20000">Under $20k</option><option value="30000">Under $30k</option><option value="40000">Under $40k</option><option value="50000">Under $50k</option></select>
        <select name="maxMileage" className="field" defaultValue={params.maxMileage||''}><option value="">Any Mileage</option><option value="100000">Under 100k</option><option value="150000">Under 150k</option><option value="200000">Under 200k</option></select>
        <select name="engine" className="field" defaultValue={params.engine||''}><option value="">Any Engine</option>{engines.slice(1).map(x=><option key={x}>{x}</option>)}</select>
        <select name="drive" className="field" defaultValue={params.drive === '4WD' ? '4x4' : params.drive === '2WD' ? '4x2' : params.drive || ''}><option value="">Any Drive</option>{drives.slice(1).map((drive) => <option key={drive.value} value={drive.value}>{drive.label}</option>)}</select>
        <select name="trim" className="field" defaultValue={params.trim||''}><option value="">Any Trim</option>{trims.slice(1).map(x=><option key={x}>{x}</option>)}</select>
        <input name="state" className="field" placeholder="State (TX)" defaultValue={params.state||''}/>
        <button className="btn primary" type="submit">SEARCH</button>
      </div>
      <div className="quick"><a className="chip" href="/browse?engine=7.3L%20Power%20Stroke%20Diesel">7.3 DIESEL</a><a className="chip" href="/browse?engine=6.0L%20Power%20Stroke%20Diesel">6.0 DIESEL</a><a className="chip" href="/browse?engine=6.8L%20V10">V10</a><a className="chip" href="/browse?drive=4x4">4X4</a><a className="chip" href="/browse?trim=Eddie%20Bauer">EDDIE BAUER</a><a className="chip" href="/browse?trim=Limited">LIMITED</a><a className="chip" href="/browse">RESET FILTERS</a></div>
    </form>
    <section className="section"><div className="sectionbar"><h2>{count ?? 0} <span className="lime">EXCURSIONS FOUND</span></h2><span className="muted">Showing active listings</span></div>
      {error && <div className="error">Unable to load listings. Check your Supabase configuration.</div>}
      {!error && !listings?.length && <div className="panel empty"><h2>No Excursions Found</h2><p>Try widening your filters, or check back soon for new listings.</p><a className="btn primary" href="/sell">SELL YOUR EXCURSION</a></div>}
      <div className="cards">{listings?.map((l: any) => { const image = listingPhotoUrl(sortedPhotoPaths(l.listing_photos)[0]) || '/excursion-placeholder.svg'; return <ListingCard key={l.id} id={l.id} title={listingTitle(l)} engine={l.engine} miles={Number(l.mileage).toLocaleString()} transmission={l.transmission} location={`${l.city}, ${l.state}`} price={formatUsd(l.asking_price)} image={image} featured={l.is_featured} />; })}</div>
    </section>
  </main></>;
}
