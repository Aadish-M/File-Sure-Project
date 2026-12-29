import Papa from 'papaparse'

export async function loadCompanies() {
  const res = await fetch(`${import.meta.env.BASE_URL}data/companies.csv`)
  if (!res.ok) throw new Error('Could not load the company list')
  const { data, meta } = Papa.parse(await res.text(), { header: true, skipEmptyLines: true })
  // A missing file can return the HTML page instead, so check the columns
  if (!meta.fields?.includes('company_number')) throw new Error('Unexpected file format')
  // Skip broken rows so one bad line cannot crash the page
  const rows = data.filter((row) => meta.fields.every((field) => typeof row[field] === 'string'))
  if (!rows.length) throw new Error('The company list is empty')
  return rows
}
