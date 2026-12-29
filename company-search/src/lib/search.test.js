import { readFileSync } from 'node:fs'
import Papa from 'papaparse'
import { expect, test } from 'vitest'
import { searchCompanies } from './search'

const csv = readFileSync('public/data/companies.csv', 'utf8')
const { data } = Papa.parse(csv, { header: true, skipEmptyLines: true })
const find = (query) => searchCompanies(data, { query, state: '', status: '' })

test('loads all companies', () => expect(find('')).toHaveLength(600))

test('finds a company number with spaces and lower case', () => {
  expect(find('u30439 mh2002 ptc168500')[0].company_number).toBe('U30439MH2002PTC168500')
})

test('treats Pvt Ltd as Private Limited', () => {
  expect(find('aarohan foods pvt ltd')[0].name).toBe('Aarohan Foods Private Limited')
})

test('labels old-name matches', () => {
  expect(find('aarohan foods').some((c) => c.matchedOldName)).toBe(true)
})

test.each(['arohan foods', 'aarohan fodos', 'aarohna foods'])('forgives a typo: %s', (query) => {
  expect(find(query)[0].name).toBe('Aarohan Foods Private Limited')
  expect(find(query)[0].closeMatch).toBe(true)
})

test('finds Bluepeak when typed as blupeak or blue peak', () => {
  for (const query of ['blupeak', 'blue peak']) {
    expect(find(query).length).toBeGreaterThan(0)
    expect(find(query).every((c) => `${c.name} ${c.old_name}`.includes('Bluepeak'))).toBe(true)
  }
})

test('accepts one wrong digit in a full company number', () => {
  expect(find('U30439MH2002PTC168509').map((c) => c.company_number)).toContain('U30439MH2002PTC168500')
})

test('returns nothing for unrelated input', () => {
  for (const query of ['qwxzv', 'zzzz foods', 'x'.repeat(500)]) expect(find(query)).toEqual([])
})

test('filters narrow the search results', () => {
  const found = searchCompanies(data, { query: 'aarohan foods', state: 'Delhi', status: '' })
  expect(found.map((c) => c.company_number)).toEqual(['U26090DL2003PTC124112'])
})

test('a filter does not swap an exact match for a similar company', () => {
  const found = searchCompanies(data, { query: 'U30439MH2002PTC168500', state: 'Delhi', status: '' })
  expect(found).toEqual([])
})

test.each(['', '   ', '!!!', '<script>alert(1)</script>', '(.*)+[', '😀', 'அ', 'a '.repeat(500), '9'.repeat(500)])(
  'does not crash on unusual input %#',
  (query) => expect(() => find(query)).not.toThrow(),
)

test('does not treat an unrelated short word as a typo', () => {
  expect(find('tata steel')).toEqual([])
})

test('forgives a missing letter in a four-letter word', () => {
  expect(find('aarohan gro').some((c) => c.name.startsWith('Aarohan Agro'))).toBe(true)
})
