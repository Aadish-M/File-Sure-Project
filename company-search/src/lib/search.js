import { distance } from './distance'
import { normalize } from './normalize'

// Lower rank = better match
export const MAX_QUERY = 100
const RANK = { number: 0, partNumber: 1, exact: 2, start: 3, name: 4, old: 5, close: 6 }

// Short words must be right; longer words may have 1 or 2 typos
const allowed = (word) => (word.length < 4 ? 0 : word.length < 8 ? 1 : 2)

// Total typos needed to match every typed word, or null if one cannot match
function typos(words, value) {
  const targets = value.split(' ')
  let total = 0
  for (const word of words) {
    let best = Infinity
    for (const target of targets) {
      best = Math.min(best, distance(word, target))
      // A typo in a half-typed word: only for longer words, or "tata" finds "Tarangini"
      if (word.length >= 5) best = Math.min(best, distance(word, target.slice(0, word.length)))
    }
    // "gro" may still mean a four-letter word such as "agro"
    const missedLetter = word.length === 3 && best === 1 &&
      targets.some((t) => t.length === 4 && distance(word, t) === 1)
    if (best > allowed(word) && !missedLetter) return null
    total += best
  }
  return total
}

// Every typed word starts a word in the name ("blue peak" also finds "Bluepeak")
function contains(value, text) {
  const targets = value.split(' ')
  const joined = text.replaceAll(' ', '')
  return (
    text.split(' ').every((word) => targets.some((t) => t.startsWith(word))) ||
    (joined.length >= 5 && value.replaceAll(' ', '').startsWith(joined))
  )
}

function match(company, text) {
  const compact = text.replaceAll(' ', '')
  const number = company.company_number.toLowerCase()

  // Company numbers: exact or partial, plus one typo in a full number
  if ((compact.match(/\d/g)?.length ?? 0) >= 4) {
    if (number === compact) return { rank: RANK.number }
    if (number.includes(compact)) return { rank: RANK.partNumber }
    if (compact.length >= 19 && distance(compact, number) === 1)
      return { rank: RANK.close, typos: 1 }
  }

  const name = normalize(company.name)
  const oldName = normalize(company.old_name)
  if (name === text) return { rank: RANK.exact }
  if (name.startsWith(text)) return { rank: RANK.start }
  if (contains(name, text)) return { rank: RANK.name }
  if (oldName && contains(oldName, text)) return { rank: RANK.old, old: true }

  const words = text.split(' ')
  const inName = typos(words, name)
  const inOld = oldName ? typos(words, oldName) : null
  if (inName !== null && (inOld === null || inName <= inOld))
    return { rank: RANK.close, typos: inName }
  if (inOld !== null) return { rank: RANK.close, typos: inOld, old: true }
  return null
}

export function searchCompanies(companies, { query, state, status }) {
  const text = normalize(query).slice(0, MAX_QUERY)
  // Match against every company first, then filter, so a filter never turns
  // an exact search into a guess at a different company
  let found = companies
    .map((company) => ({ company, hit: text ? match(company, text) : { rank: 0 } }))
    .filter((r) => r.hit)

  // Close spellings appear only when nothing matches as typed, and only the closest
  const direct = found.filter((r) => r.hit.rank < RANK.close)
  if (direct.length) found = direct
  else {
    const fewest = Math.min(...found.map((r) => r.hit.typos))
    found = found.filter((r) => r.hit.typos === fewest)
  }

  return found
    .filter(({ company: c }) => (!state || c.state === state) && (!status || c.status === status))
    .sort((a, b) => a.hit.rank - b.hit.rank || a.company.name.localeCompare(b.company.name))
    .map(({ company, hit }) => ({
      ...company,
      matchedOldName: Boolean(hit.old),
      closeMatch: hit.rank === RANK.close,
    }))
}
