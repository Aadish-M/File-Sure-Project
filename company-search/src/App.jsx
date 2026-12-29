import { useEffect, useMemo, useState } from 'react'
import './App.css'
import Header from './components/Header'
import SearchBar from './components/SearchBar'
import Filters from './components/Filters'
import ResultList from './components/ResultList'
import StatusMessage from './components/StatusMessage'
import { loadCompanies } from './lib/loadCompanies'
import { normalize } from './lib/normalize'
import { MAX_QUERY, searchCompanies } from './lib/search'

const EMPTY = { query: '', state: '', status: '' }
const PAGE = 20
const EXAMPLES = ['Aarohan Foods', 'blupeak', 'U30439MH2002PTC168500']
const shorten = (text) => (text.length > 60 ? `${text.slice(0, 60)}…` : text)
const unique = (rows, key) => [...new Set(rows.map((r) => r[key]))].sort()

export default function App() {
  const [companies, setCompanies] = useState(null)
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState(EMPTY)
  const [limit, setLimit] = useState(PAGE)

  useEffect(() => {
    loadCompanies().then(setCompanies).catch(() => setFailed(true))
  }, [])

  const results = useMemo(
    () => (companies ? searchCompanies(companies, search) : []),
    [companies, search],
  )

  function update(change) {
    setSearch((current) => ({ ...current, ...change }))
    setLimit(PAGE)
  }

  const filtered = Boolean(search.state || search.status)
  // When filters hide every match, count what exists without them
  const hidden = companies && filtered && results.length === 0
    ? searchCompanies(companies, { ...search, state: '', status: '' }).length
    : 0

  const typed = search.query.trim()
  // Symbols or unsupported scripts leave nothing to search for
  const unusable = typed !== '' && normalize(typed) === ''

  let content
  if (failed) {
    content = (
      <StatusMessage title="We couldn’t load the company list">
        <p>Check your internet connection and try again.</p>
        <button onClick={() => window.location.reload()}>Try again</button>
      </StatusMessage>
    )
  } else if (!companies) {
    content = <StatusMessage title="Loading companies…" />
  } else if (unusable) {
    content = (
      <StatusMessage title="Enter letters or numbers">
        <p>Search with an English company name, old name or company number.</p>
        <button onClick={() => update(EMPTY)}>Clear all</button>
      </StatusMessage>
    )
  } else if (results.length === 0) {
    content = (
      <StatusMessage title={typed ? `No companies match “${shorten(typed)}”` : 'No companies match these filters'}>
        <p>
          {hidden
            ? `${hidden} ${hidden === 1 ? 'match is' : 'matches are'} hidden by your filters.`
            : typed
              ? 'Check the spelling, use fewer words or try the company number.'
              : 'Choose a different state or status.'}
        </p>
        {filtered && (
          <button onClick={() => update({ state: '', status: '' })}>Remove filters</button>
        )}
        <button onClick={() => update(EMPTY)}>Clear all</button>
      </StatusMessage>
    )
  } else {
    content = <ResultList results={results} limit={limit} onMore={() => setLimit(limit + PAGE)} />
  }

  return (
    <>
      <Header />
      <main className="container">
        <h1>Company search</h1>
        <SearchBar value={search.query} onChange={(query) => update({ query })} />
        <Filters {...search} onChange={update}
          canReset={Boolean(search.query) || filtered} onReset={() => update(EMPTY)}
          states={unique(companies ?? [], 'state')}
          statuses={unique(companies ?? [], 'status')} />
        {typed.length > MAX_QUERY && (
          <p className="muted">Long search: only the first {MAX_QUERY} characters are used.</p>
        )}
        {companies && !typed && (
          <div className="examples">
            <span className="muted">Try:</span>
            {EXAMPLES.map((example) => (
              <button key={example} onClick={() => update({ ...EMPTY, query: example })}>
                {example}
              </button>
            ))}
          </div>
        )}
        {content}
      </main>
    </>
  )
}
