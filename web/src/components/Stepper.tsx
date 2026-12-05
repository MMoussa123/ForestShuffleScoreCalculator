interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
}

/** Big friendly number input with − / + buttons. */
export function Stepper({ value, onChange, min = 0, max = 999, label }: Props) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Number.isFinite(v) ? Math.round(v) : min)));
  return (
    <div className="stepper">
      <button className="stepper__btn" onClick={() => set(value - 1)} disabled={value <= min} aria-label={`Fewer ${label}`}>
        −
      </button>
      <input
        className="stepper__input"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => set(e.target.valueAsNumber)}
        onFocus={(e) => e.target.select()}
      />
      <button className="stepper__btn" onClick={() => set(value + 1)} disabled={value >= max} aria-label={`More ${label}`}>
        +
      </button>
    </div>
  );
}
