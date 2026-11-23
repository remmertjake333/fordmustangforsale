const STEPS = ['Vehicle Info', 'Photos', 'Description', 'Payment', 'Go Live'];

/** `current` is the 1-based active step. Pass 6 once the listing is live so every step is complete. */
export default function SellProgress({ current }: { current: number }) {
  return (
    <div className="progress" aria-label="Listing steps">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const state = step < current ? 'done' : step === current ? 'current' : '';
        return (
          <div key={label}>
            <div className={`step ${state}`.trim()} aria-current={step === current ? 'step' : undefined}>{step}</div>
            <small>{label}</small>
          </div>
        );
      })}
    </div>
  );
}
