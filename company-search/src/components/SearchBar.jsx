export default function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <label htmlFor="q">Company name, old name or company number</label>
      <input id="q" type="search" value={value} autoComplete="off" spellCheck="false"
        placeholder="e.g. Aarohan Foods" onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
