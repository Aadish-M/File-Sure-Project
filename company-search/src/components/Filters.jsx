function Select({ label, value, options, onChange }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{label}</option>
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  )
}

export default function Filters({ states, statuses, state, status, onChange, canReset, onReset }) {
  return (
    <div className="filters">
      <Select label="All states" value={state} options={states}
        onChange={(v) => onChange({ state: v })} />
      <Select label="All statuses" value={status} options={statuses}
        onChange={(v) => onChange({ status: v })} />
      {canReset && <button type="button" className="reset" onClick={onReset}>Clear all</button>}
    </div>
  )
}
