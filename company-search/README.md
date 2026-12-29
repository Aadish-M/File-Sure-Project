# FileSure Company Search

A search page over a list of 600 fictional Indian companies (`public/data/companies.csv`). It finds the right company even when people don't type the name the way it is registered. Built for CAs, lawyers and business owners.

**Live link:** _add your Vercel link here_

## What it does

- Searches by **current name**, **old name** and **company number**, including partial input.
- **Forgives spelling mistakes** (a missing, extra, wrong or swapped letter).
- **Filters** by state and status, working together with the search.
- Each result shows the company number, state, status, incorporation date, paid-up capital and any old name, so similar companies can be told apart.
- Old-name matches are labelled "Matched old name".
- Clear messages for empty input, no matches, filters hiding matches, symbols-only input, very long input, loading and loading failure.
- A **Clear all** button, and a layout that works from 320px phones to laptops.

## How search works

Text is simplified first: lower case, no accents or punctuation, and "Pvt Ltd" read as "Private Limited". Results are then ranked:

1. Exact company number
2. Part of a company number
3. Exact current name
4. Name starts with the typed text
5. Every typed word matches the current name
6. Every typed word matches an old name
7. Close spellings, shown only when nothing matches as typed, and only the closest

Spelling tolerance uses Damerau-Levenshtein distance: words under 4 letters must be exact, 4 to 7 letters allow 1 typo, 8 or more allow 2. Every typed word must match, so unrelated companies are not returned. Filters are applied after matching, so a filter never swaps an exact match for a similar company.

## Tech stack

| Tool | Purpose |
|---|---|
| React + Vite | Interface and dev/build tooling |
| Plain CSS | Styling and responsive layout |
| PapaParse | Safe CSV parsing |
| Vitest | Automated tests |

There is no backend: with 600 rows, search runs in the browser.

## Project structure

```text
public/data/companies.csv   the company list
src/lib/                    search logic, no React (loadCompanies, normalize, distance, search, format, tests)
src/components/             Header, SearchBar, Filters, ResultList, CompanyCard, StatusMessage
src/App.jsx                 state and screen logic
```

## Run locally

```bash
npm install
npm run dev     # development
npm test        # tests
npm run build   # production build
```

Needs Node 20.19+ or 22.12+.

## Limitations

- Typos in words under 4 letters are not corrected.
- Searching is in English letters and numbers only.
- If an exact match exists, similar spellings are hidden.

## AI use

Built with Claude. The full chats are in the `ai-chats/` folder.
