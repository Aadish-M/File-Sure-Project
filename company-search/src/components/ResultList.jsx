import CompanyCard from './CompanyCard'

export default function ResultList({ results, limit, onMore }) {
  return (
    <section>
      <p className="muted" role="status">
        {results[0].closeMatch && 'No exact match. Showing close spellings: '}
        {results.length} {results.length === 1 ? 'company' : 'companies'}
      </p>
      <ul className="results">
        {results.slice(0, limit).map((c) => <CompanyCard key={c.company_number} company={c} />)}
      </ul>
      {results.length > limit && <button onClick={onMore}>Show more</button>}
    </section>
  )
}
