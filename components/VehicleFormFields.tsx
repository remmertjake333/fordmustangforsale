import { listingTitle } from '@/lib/listing-display';
import {
  BODY_STYLES,
  ENGINE_OPTIONS,
  GENERATIONS,
  TITLE_STATUSES,
  TRANSMISSION_OPTIONS,
  TRIM_OPTIONS,
  US_STATES,
  VehicleDraft,
  engineValue,
  generationForYear,
  modelYearChoices,
  parseYearValue,
  trimValue,
  withCurrentOption,
} from '@/lib/vehicle';

export default function VehicleFormFields({
  draft,
  onChange,
}: {
  draft: VehicleDraft;
  onChange: (next: VehicleDraft) => void;
}) {
  const set = (key: keyof VehicleDraft, value: string) => onChange({ ...draft, [key]: value });
  const parsed = parseYearValue(draft.yearValue);
  const generation = parsed ? generationForYear(parsed.year) : '';
  const generationName = GENERATIONS.find((item) => item.id === generation);
  const previewReady = Boolean(parsed || trimValue(draft));
  const preview = listingTitle({
    year: parsed?.year,
    year_half: parsed?.yearHalf,
    trim: trimValue(draft),
    body_style: draft.bodyStyle,
  });
  const years = modelYearChoices();
  const trimOptions = withCurrentOption([...TRIM_OPTIONS, 'Other'], draft.trimChoice);
  const engineOptions = withCurrentOption([...ENGINE_OPTIONS, 'Other'], draft.engineChoice);
  const stateOptions = withCurrentOption(US_STATES.map(([code]) => code), draft.state);
  const stateName = new Map(US_STATES);

  return (
    <>
      <div className="wide title-preview">
        <div className="muted">{previewReady ? 'Listing title' : 'Listing title example'}</div>
        <strong>{previewReady ? preview : '1967 Ford Mustang GT Fastback'}</strong>
        <p className="hint">
          The public title is the model year, trim, and body style. Generation is saved from the year.
          {generationName ? ` Generation: ${generationName.label} (${generationName.years}).` : ''}
          {engineValue(draft) ? ` Engine on the listing: ${engineValue(draft)}.` : ''}
        </p>
      </div>
      <div>
        <label>Model year *</label>
        <select className="input" required value={draft.yearValue} onChange={(e) => set('yearValue', e.target.value)}>
          <option value="">Select year</option>
          {years.map((year) => <option key={year.value} value={year.value}>{year.label}</option>)}
        </select>
      </div>
      <div>
        <label>Generation</label>
        <input className="input" readOnly value={generationName ? `${generationName.label} (${generationName.years})` : 'Chosen from the model year'} />
      </div>
      <div>
        <label>Trim or package *</label>
        <select className="input" required value={draft.trimChoice} onChange={(e) => set('trimChoice', e.target.value)}>
          <option value="">Select trim</option>
          {trimOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        {draft.trimChoice === 'Other' && (
          <input className="input" style={{ marginTop: 8 }} required placeholder="Enter the trim or package" value={draft.trimOther} onChange={(e) => set('trimOther', e.target.value)} />
        )}
      </div>
      <div>
        <label>Body style *</label>
        <select className="input" required value={draft.bodyStyle} onChange={(e) => set('bodyStyle', e.target.value)}>
          <option value="">Select body style</option>
          {BODY_STYLES.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div>
        <label>Engine *</label>
        <select className="input" required value={draft.engineChoice} onChange={(e) => set('engineChoice', e.target.value)}>
          <option value="">Select engine</option>
          {engineOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        {draft.engineChoice === 'Other' && (
          <input className="input" style={{ marginTop: 8 }} required placeholder="Enter the engine" value={draft.engineOther} onChange={(e) => set('engineOther', e.target.value)} />
        )}
      </div>
      <div>
        <label>Transmission *</label>
        <select className="input" required value={draft.transmission} onChange={(e) => set('transmission', e.target.value)}>
          <option value="">Select transmission</option>
          {TRANSMISSION_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div>
        <label>Mileage *</label>
        <input className="input" required type="number" min={0} step={1} value={draft.mileage} onChange={(e) => set('mileage', e.target.value)} />
      </div>
      <div>
        <label>Exterior color *</label>
        <input className="input" required value={draft.exterior_color} onChange={(e) => set('exterior_color', e.target.value)} />
      </div>
      <div>
        <label>Interior color</label>
        <input className="input" value={draft.interior_color} onChange={(e) => set('interior_color', e.target.value)} />
      </div>
      <div>
        <label>VIN (optional)</label>
        <input className="input" value={draft.vin} onChange={(e) => set('vin', e.target.value)} />
      </div>
      <div>
        <label>Asking price *</label>
        <input className="input" required type="number" min={0} step="0.01" value={draft.asking_price} onChange={(e) => set('asking_price', e.target.value)} />
      </div>
      <div>
        <label>City *</label>
        <input className="input" required value={draft.city} onChange={(e) => set('city', e.target.value)} />
      </div>
      <div>
        <label>State *</label>
        <select className="input" required value={draft.state} onChange={(e) => set('state', e.target.value)}>
          <option value="">Select state</option>
          {stateOptions.map((code) => <option key={code} value={code}>{stateName.get(code) ? `${code} — ${stateName.get(code)}` : code}</option>)}
        </select>
      </div>
      <div>
        <label>ZIP</label>
        <input className="input" value={draft.zip} onChange={(e) => set('zip', e.target.value)} />
      </div>
      <div>
        <label>Title status *</label>
        <select className="input" required value={draft.title_status} onChange={(e) => set('title_status', e.target.value)}>
          {withCurrentOption(TITLE_STATUSES, draft.title_status).map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <p className="hint">Clean, rebuilt, salvage, or lien. This is the vehicle title, not the listing headline.</p>
      </div>
    </>
  );
}
