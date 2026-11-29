import { BODY_STYLES, ENGINE_OPTIONS, GENERATIONS, TRANSMISSION_OPTIONS, TRIM_OPTIONS, modelYearChoices } from '@/lib/vehicle';

export default function SearchForm({
  params,
}: {
  params: Record<string, string | undefined>;
}) {
  const years = modelYearChoices();
  return (
    <form className="searchbox" action="/browse" method="get">
      <div className="searchgrid">
        <select name="generation" className="field" defaultValue={params.generation || ''}>
          <option value="">Generation</option>
          {GENERATIONS.map((generation) => <option key={generation.id} value={generation.id}>{generation.label}</option>)}
        </select>
        <select name="year" className="field" defaultValue={params.year || ''}>
          <option value="">Year</option>
          {years.map((year) => <option key={year.value} value={year.value}>{year.label}</option>)}
        </select>
        <select name="trim" className="field" defaultValue={params.trim || ''}>
          <option value="">Trim</option>
          {TRIM_OPTIONS.map((trim) => <option key={trim} value={trim}>{trim}</option>)}
        </select>
        <select name="body" className="field" defaultValue={params.body || ''}>
          <option value="">Body</option>
          {BODY_STYLES.map((body) => <option key={body} value={body}>{body}</option>)}
        </select>
        <select name="transmission" className="field" defaultValue={params.transmission || ''}>
          <option value="">Transmission</option>
          {TRANSMISSION_OPTIONS.map((transmission) => <option key={transmission} value={transmission}>{transmission}</option>)}
        </select>
        <select name="engine" className="field" defaultValue={params.engine || ''}>
          <option value="">Engine</option>
          {ENGINE_OPTIONS.map((engine) => <option key={engine} value={engine}>{engine}</option>)}
        </select>
        <select name="maxPrice" className="field" defaultValue={params.maxPrice || ''}>
          <option value="">Price</option>
          <option value="15000">Under $15k</option>
          <option value="25000">Under $25k</option>
          <option value="40000">Under $40k</option>
          <option value="60000">Under $60k</option>
        </select>
        <select name="maxMileage" className="field" defaultValue={params.maxMileage || ''}>
          <option value="">Mileage</option>
          <option value="30000">Under 30k</option>
          <option value="60000">Under 60k</option>
          <option value="100000">Under 100k</option>
          <option value="150000">Under 150k</option>
        </select>
        <input name="state" className="field" placeholder="State (TX)" defaultValue={params.state || ''} aria-label="State" />
        <button className="btn primary" type="submit">SEARCH</button>
      </div>
      <div className="quick">
        <a className="chip" href="/browse?generation=1st">1ST GEN</a>
        <a className="chip" href="/browse?generation=fox">FOX BODY</a>
        <a className="chip" href="/browse?generation=s550">S550</a>
        <a className="chip" href="/browse?trim=GT">GT</a>
        <a className="chip" href="/browse?trim=Shelby%20GT500">GT500</a>
        <a className="chip" href="/browse?trim=Dark%20Horse">DARK HORSE</a>
        <a className="chip" href="/browse?body=Convertible">CONVERTIBLE</a>
        <a className="chip" href="/browse?transmission=Manual">MANUAL</a>
        <a className="chip" href="/browse">RESET</a>
      </div>
    </form>
  );
}
