import { listingTitle } from '@/lib/listing-display';
import {
  DRIVETRAIN_OPTIONS,
  ENGINE_OPTIONS,
  TRANSMISSION_OPTIONS,
  US_STATES,
  VehicleDraft,
  engineValue,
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
  const previewReady = Boolean(draft.year.trim() || draft.trim.trim());
  const preview = listingTitle({ year: draft.year, trim: draft.trim, drivetrain: draft.drivetrain });
  const drivetrainOptions = withCurrentOption(DRIVETRAIN_OPTIONS, draft.drivetrain);
  const transmissionOptions = withCurrentOption(TRANSMISSION_OPTIONS, draft.transmission);
  const stateOptions = withCurrentOption(US_STATES.map(([code]) => code), draft.state);
  const stateName = new Map(US_STATES);

  return (
    <>
      <div className="wide title-preview">
        <div className="muted">{previewReady ? 'Listing title' : 'Listing title example'}</div>
        <strong>{previewReady ? preview : '2003 Ford Excursion Limited'}</strong>
        <p className="hint">
          The public title is generated from the year and trim, and adds 4x4 when that is the drivetrain.
          Engine, price, and city show next to it. There is no separate title field.
          {engineValue(draft) ? ` Engine on the listing: ${engineValue(draft)}.` : ''}
        </p>
      </div>
      <div>
        <label>Year *</label>
        <input className="input" required type="number" min={2000} max={2026} value={draft.year} onChange={(e) => set('year', e.target.value)} />
      </div>
      <div>
        <label>Trim *</label>
        <input className="input" required value={draft.trim} onChange={(e) => set('trim', e.target.value)} placeholder="Limited, Eddie Bauer, XLT" />
        <p className="hint">Trim is part of the generated title.</p>
      </div>
      <div>
        <label>Engine *</label>
        <select className="input" required value={draft.engineChoice} onChange={(e) => set('engineChoice', e.target.value)}>
          <option value="">Select engine</option>
          {ENGINE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
          <option value="Other">Other</option>
        </select>
        {draft.engineChoice === 'Other' && (
          <input className="input" style={{ marginTop: 8 }} required placeholder="Enter the engine" value={draft.engineOther} onChange={(e) => set('engineOther', e.target.value)} />
        )}
      </div>
      <div>
        <label>Drivetrain *</label>
        <select className="input" required value={draft.drivetrain} onChange={(e) => set('drivetrain', e.target.value)}>
          <option value="">Select drivetrain</option>
          {drivetrainOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div>
        <label>Transmission *</label>
        <select className="input" required value={draft.transmission} onChange={(e) => set('transmission', e.target.value)}>
          {transmissionOptions.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div>
        <label>Mileage *</label>
        <input className="input" required type="number" min={0} step={1} value={draft.mileage} onChange={(e) => set('mileage', e.target.value)} />
      </div>
      <div>
        <label>Exterior Color *</label>
        <input className="input" required value={draft.exterior_color} onChange={(e) => set('exterior_color', e.target.value)} />
      </div>
      <div>
        <label>Interior Color</label>
        <input className="input" value={draft.interior_color} onChange={(e) => set('interior_color', e.target.value)} />
      </div>
      <div>
        <label>VIN (Optional)</label>
        <input className="input" value={draft.vin} onChange={(e) => set('vin', e.target.value)} />
      </div>
      <div>
        <label>Asking Price *</label>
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
        <label>Title Status *</label>
        <input className="input" required value={draft.title_status} onChange={(e) => set('title_status', e.target.value)} placeholder="Clean" />
        <p className="hint">Vehicle title status, such as Clean or Salvage. This is not the listing headline.</p>
      </div>
    </>
  );
}
