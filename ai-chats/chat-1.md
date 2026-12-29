# FileSure Company Search: Project Reference

Interview and demo-video reference, built from our conversation and the project files as they stand now. Status labels: **Implemented**, **Partially implemented**, **Planned**, **Not implemented**, **Not confirmed**.

## 1. Project Overview

**Title:** FileSure Company Search. **Purpose:** a take-home assignment for FileSure (filesure.in), a company that holds official records of Indian companies and LLPs. The deadline in the assignment is Tuesday, 29 December, 11:59 pm India time.

**Problem (from the assignment):** people rarely type a company’s name the way it is registered. The task is to build a search page over 600 made-up companies that finds the right one anyway.

**What it solves:** a user can type a rough name, an old name, part of a company number or a slightly misspelled name and still reach the right company, then tell similar companies apart.

**Target users:** CAs, lawyers and business owners.

**Objectives from the assignment:**

- Find companies by name, old name or company number, even with a spelling mistake.
- Show enough detail to tell two similar companies apart.
- Filter by state and status.
- Make it clear when nothing matches, and what to try next.
- Work on phone and laptop, and handle empty, wrong and very long input.
- Put it online, push the code to GitHub, share the AI chats and record a video.

**Key features actually implemented:** search across `name`, `old_name` and `company_number`; typo tolerance; state and status filters; result cards with distinguishing details; “Matched old name” label; “Show more” paging (20 at a time); Clear all; loading, load-failure, no-result, filters-hide-results, symbols-only and long-input messages; example searches.

## 2. Feature Explanation

| Feature | What the user does | What happens inside | Status |
| --- | --- | --- | --- |
| Search box | Types a name, old name or number | `App.jsx` updates `search.query`; `searchCompanies()` re-ranks all 600 rows on every change | Implemented |
| Typo tolerance | Types e.g. `arohan foods` | `distance.js` counts typos; matching words within the allowed typo count are accepted | Implemented |
| Old-name search | Types a previous name | `match()` checks the normalised `old_name`; result is flagged `matchedOldName` and the card shows a highlighted “Matched old name” | Implemented |
| Company-number search | Types full or partial number, any case, with spaces | Compared to the lower-case number; exact, partial, or one wrong character in a full number (shown as a close match) | Implemented |
| State and status filters | Picks from two dropdowns | Options are built from the CSV values; filters are applied after matching | Implemented |
| Clear all | Clicks the button (shown when something is typed or filtered) | Resets query, state and status | Implemented |
| Result cards | Reads results | `CompanyCard` shows name, number, state, incorporation date, paid-up capital, status badge, old name | Implemented |
| Show more | Clicks the button | Increases the visible limit by 20 | Implemented |
| Example searches | Clicks `Aarohan Foods`, `blupeak` or a number | Fills the search box | Implemented |
| Empty input | Leaves the box blank | Shows all 600 companies and the examples | Implemented |
| No match | Types nonsense | “No companies match “…”” with advice and a Clear all button | Implemented |
| Filters hide matches | Picks a filter that excludes the match | Says how many matches are hidden; Remove filters button | Implemented |
| Symbols or unsupported scripts | Types `!!!`, an emoji or Tamil letters | “Enter letters or numbers” | Implemented |
| Very long query | Pastes a paragraph | Only the first 100 characters are used, with a note | Implemented |
| Loading and failure | Opens the page | “Loading companies…” text; on failure, an error message with Try again | Implemented (loading is text only) |
| Search and filters saved in the page address | n/a | Proposed in my design message but never built | **Not implemented** |
| Grey skeleton loading lines | n/a | Shown in the mockup, not built | **Not implemented** |
| Company detail page | n/a | Deliberately left out; cards show every column | Not implemented (by choice) |

## 3. Technology Stack

Versions are from `npm ls` on my test copy. Your machine may differ slightly: **Not confirmed**.

| Technology | Version | Why | Where | Role |
| --- | --- | --- | --- | --- |
| React | 19.3.1 | Search, filters and results must update together | `src/App.jsx`, `src/components/*` | Builds the interface from components |
| JavaScript | n/a | You know web basics; no extra language to learn | All `src` files | App and search logic |
| HTML | n/a | Page shell | `index.html` | Title, viewport tag, font link, root element |
| CSS (plain) | n/a | One page, so no framework needed | `src/index.css`, `src/App.css` | Colours, typography, responsive layout |
| Vite | 8.4.6 | Fast dev server and build | `vite.config.js`, scripts in `package.json` | Runs `npm run dev`, produces `dist/` |
| @vitejs/plugin-react | 6.4.0 | Lets Vite compile JSX | `vite.config.js` | React support (came with the template) |
| PapaParse | 5.7.2 | Safer than splitting text on commas | `src/lib/loadCompanies.js` | Turns the CSV text into row objects |
| Vitest | 5.1.2 | Prove search behaviour with repeatable tests | `src/lib/search.test.js` | Runs `npm test` |
| Oxlint | 1.99.0 | Came with the Vite template | `npm run lint` | Flags likely mistakes |
| IBM Plex Sans (Google Fonts) | n/a | Professional look, equal-width digits for numbers | `index.html`, `index.css` | Typeface |

Not used, on purpose: backend, database, router, Tailwind, state library, search library such as Fuse.js. These were rejected in my stack answer as unnecessary for 600 rows.

## 4. Architecture and Workflow

**Workflow:** the browser opens the page, `main.jsx` mounts `App`. `App` calls `loadCompanies()`, which fetches `data/companies.csv` and parses it. While waiting, it shows “Loading companies…”. Once loaded, `App` builds the state and status lists, and shows all rows. Each keystroke or filter change updates `search`; a `useMemo` calls `searchCompanies()`; the result goes to `ResultList`, which renders up to 20 `CompanyCard`s.

```text
 companies.csv (public/data)
        |  fetch + PapaParse
        v
  loadCompanies.js ---> App.jsx  (state: companies, search, limit, failed)
                          |  |  \
          SearchBar <-----+  |   +--> Filters (state, status, Clear all)
                             v
                  searchCompanies()  <-- normalize.js, distance.js
                             |
                             v
   StatusMessage  or  ResultList --> CompanyCard x N
```

**Components:**

- `Header.jsx`: the FileSure bar.
- `SearchBar.jsx`: labelled input.
- `Filters.jsx`: two dropdowns and the Clear all button.
- `ResultList.jsx`: result count, “No exact match” notice, cards, Show more.
- `CompanyCard.jsx`: one company.
- `StatusMessage.jsx`: shared box for loading, error and no-result messages.
- `App.jsx`: holds all state and chooses what to show.

**Library files (no React, so they can be tested alone):** `loadCompanies.js`, `normalize.js`, `distance.js`, `search.js`, `format.js` (rupees as ₹ Cr / L, dates as “22 Jul 2023”).

**Communication:** components do not talk to each other. `App` passes values and callbacks down as props (parent to child, data down, events up).

**Loading safeguards:** `loadCompanies.js` rejects a response that lacks the `company_number` column (a missing file can return an HTML page), drops broken rows and fails on an empty list.

## 5. Search Logic

**Step 1, normalise (`normalize.js`):** remove accents, lower-case, replace punctuation with spaces, read `pvt` as `private` and `ltd` as `limited`. The query is cut to 100 characters (`MAX_QUERY`).

**Step 2, match each company (`match()` in `search.js`) in this rank order:**

1. Exact company number
2. Partial company number (only if the query has at least 4 digits)
3. Exact current name
4. Current name starts with the query
5. Every typed word starts a word in the name (`blue peak` also finds `Bluepeak`)
6. Same test on the old name (labelled as an old-name match)
7. Close spelling (rank 6)

**Typo handling:** `distance.js` is a Damerau-Levenshtein distance: a missing, extra, wrong or swapped letter each count as 1. Allowed typos per word: under 4 letters 0, 4 to 7 letters 1, 8 or more 2. Every typed word must match. Two review fixes: half-typed prefix matching needs words of 5+ letters (otherwise `tata` matched `Tarangini`), and a 3-letter word may be a 4-letter word missing a letter (`gro` finds `Agro`).

**Number typos:** a full-length number (19+ characters) with exactly one wrong character is shown as a close match, never an exact one.

**Similar-company handling:** close spellings appear only if nothing matches as typed, and only those with the fewest typos. Names repeat in the data, so every card shows number, state, date, capital and status. Filters are applied after matching, so filtering never turns an exact search into a guess at another company.

**No-result handling:** `App.jsx` chooses the message: filters hid matches (with a count), nothing matched, or symbols only. **Suggestions:** advice text and example buttons only. There is no “Did you mean…” list: **Not implemented**.

**Sorting:** by rank, then by name.

## 6. Dataset

- **File:** `public/data/companies.csv`, provided by FileSure with the assignment, described there as “600 made-up companies”. The data is **fictional**.
- **Rows:** 600, with 600 unique company numbers, no duplicate rows.
- **Columns (7):** `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr`.
- **Contents:** `company_number` is a 21-character code (e.g. `U63241UP2023PTC100000`) whose state code and year match the row’s state and date. `old_name` is blank for 510 rows (90 have one; 87 distinct values). `name` has 424 distinct values, so names repeat. 10 states. Status: Active 339, Amalgamated 91, Strike Off 85, Under Liquidation 85. `incorporated` is `YYYY-MM-DD`, 1985 to 2024. `paid_up_capital_inr` is whole rupees, about ₹2 lakh to ₹4.99 crore.
- **Cleaning:** none needed. At load time capital is converted for display and names are normalised for matching; the original text is kept for display.

## 7. Development Decisions

| Decision | Reason (source) | Alternatives | Limitation |
| --- | --- | --- | --- |
| React | You chose React; it suits linked search, filters and results (stated) | Plain JS | Heavier than needed for one page (inferred) |
| CSV in the browser, no database | 600 rows; no backend needed (stated) | Database plus API | Whole file downloads on every visit |
| PapaParse | Safer than splitting on commas (stated) | Manual parsing | Extra dependency |
| Vite | Fast, simple setup; the template tested here (stated) | Create React App, Next.js | None noted |
| Own ranking, no Fuse.js | Easier to control and explain (stated) | Fuse.js | I own the maintenance; the typo rules are hand-tuned |
| Plain CSS | One page (stated) | Tailwind | More manual work |
| `lib` has no React | So search can be tested alone (stated) | Logic inside components | n/a |
| Hosting | **We recommended Vercel. GitHub Pages was never discussed in our chat.** | GitHub Pages, Netlify | See section 10 |

## 8. AI Usage and Conversation History

**Main prompts, in order (excerpts):**

1. Assignment screenshots plus the CSV: “First, go through the assignment carefully and explain what exactly needs to be built... Don’t start writing code yet.”
2. “Please inspect the complete dataset and tell me what columns are available... Please don’t assume any column names.”
3. “Plan the complete UI for desktop and mobile... Suggest a good colour combination, typography, spacing and layout.” (I produced a mockup.)
4. “Can you recommend a suitable technology stack... explain what it does and why we need it... Don’t generate all the code at once.”
5. “Start with the overall page layout, header, search section, filters area and results section... complete code for each file.”
6. “Now let’s work on the most important part... Implement this using a suitable search algorithm... Explain how the matching and ranking work.”
7. “Add filters for state and company status... Add a clear option.”
8. “Please handle all the situations mentioned in the assignment...” (empty, no match, long, invalid, CSV failure.)
9. “Please review the entire project... Give me a list of actual tests, their expected results and the results observed.”
10. A README description, then a 350-character summary, then this document.

**Genuine problems (all from this conversation):**

**A. Wrong folder and missing project files.** You ran `npm run dev` in `File Sure Project` and got `ENOENT ... package.json`. My zip held only the website code, so the setup commands had to come first. You later ran commands inside `company-search\company-search`, and a doubled command (`src\componentsdir src\components`) failed. I explained the folder layout and asked for `dir` output. The page then loaded (Vite starter screen, then the real site).

**B. Files in the wrong place.** After the search update, `npm test` failed with “Cannot find module ‘./normalize’”: `search.js` was in the main folder, not `src\lib`. I had given individual files without their folders. I sent `company-search-full.zip`, tested it in a clean copy (10 tests passed). The same error came back because the old copy was still in the main folder, so I gave a `Remove-Item` command. You then moved on to filters, which suggests it was fixed: **not stated explicitly**.

**C. My filter logic could give a wrong guess (found by me, not you).** The first version filtered before matching. If an exact company was filtered out, a similar company could appear as a “close spelling”. While adding Clear all I changed it to match first, then filter, and added two tests.

**D. Bugs my review found in my own search code.** The audit showed `tata steel` returning Tarangini Steels, and a dropped letter in “Agro” finding nothing (15 deleted-letter misses). Both were fixed with the two tests above.

**E. A weak test.** The Bluepeak test would have passed on an empty result. I added a not-empty check.

**F. Proposed but not built.** My UI plan said search and filters would be saved in the page address and that loading would use grey placeholder lines. Neither was built.

**G. Unresolved:** the Vite `command-lock` error (likely a second dev server already running, not confirmed) and a blank page after the UX update. A fresh copy worked in my test (20 cards, no code error), but the cause on your machine is **Not confirmed**, and I have not seen the result of the fix.

I found no case where you rejected my output because it misread a requirement.

## 9. Testing

**Performed**

- **23 automated tests** (`npm test`, passing when I ran it for this document): all 600 load; number with spaces and lower case; `Pvt Ltd`; old-name label; typos (`arohan foods`, `aarohan fodos`, `aarohna foods`); `blupeak` and `blue peak`; one wrong digit in a number; nonsense returns nothing; filters narrow results; a filter does not swap an exact match; nine odd inputs (empty, spaces, `!!!`, `<script>`, regex characters, emoji, Tamil letter, 1,000-character strings); `tata steel` returns nothing; `aarohan gro`.
- **Data audit script (not part of the project):** all 600 numbers, names and 90 old names found; all 55 state and status combinations had the right counts; speed 2 to 17 ms. The script’s last run reported one failure after printing all results. Cause **Not confirmed**.
- **Browser checks (automated Chrome):** 360 and 1280 px had no sideways scrolling; typing, filters, Clear all, odd inputs, and CSV failure (blocked, 404, HTML instead of CSV) each showed the right message without a page error.
- Dropping one letter from each of the 600 names always returned the right company.

**Not performed:** phone checks at 320 and 390 px, tap-target sizes, a visual check by eye, tests on real phones, accessibility tools, and a test of the live site.

**Recommended:** pick 10 companies and confirm each by number, name, old name and a typo; search `aarohan foods` and confirm 4 results with their different states; check each filter combination count against the CSV; test with a slow connection; open on a phone.

**Edge cases and duplicates:** names repeat (308 rows share a name), so distinguish by company number. Some old names equal another company’s current name. To check duplicates, search a repeated name and compare numbers.

## 10. GitHub and Deployment

**Honest status: none of this was done in our conversation.**

- **Repository:** not created here. Planned layout: project root with `src/`, `public/data/`, `index.html`, `package.json`, `README.md`, and `ai-chats/`. `ai-chats/` is required by the assignment but does not exist yet.
- **GitHub Pages, base path and GitHub Actions:** **Not implemented.** `vite.config.js` has no `base` setting and there is no `.github` folder. The code reads the CSV with `import.meta.env.BASE_URL`, so a base path would work if you add one. If you do deploy to a Pages subfolder, Vite needs `base: '/repo-name/'`, because assets otherwise load from the wrong address.
- **Vercel:** recommended but not confirmed as used. A live link is **Not confirmed**.

## 11. Limitations and Future Improvements

**Current limits:** no typo fixes in words under 4 letters; English letters and numbers only; if an exact match exists, similar spellings are hidden; whole CSV downloads in the browser; loading shows text only; no saved links; Pages and README placeholders still to fill.

**Proposed, not built:** save search and filters in the URL; skeleton loading; a “Did you mean…” list; highlighting matched text; wait a moment before searching on each keystroke (only if data grows); a database and API with server-side search for millions of records; Indian-language name support.

Authentication is **not relevant** to this assignment.

## 12. Interview Answers

**Tell me about your project.** I built a company search page for 600 fictional Indian companies. You can search by name, old name or company number, even with a spelling mistake, and filter by state and status. It works on phone and laptop, and handles empty, wrong and very long input.

**What problem does it solve?** People rarely type a name exactly as registered. The page still finds the right company and shows enough detail to tell similar ones apart.

**Explain the architecture.** React runs in the browser. `App.jsx` loads the CSV with PapaParse, keeps the search and filters in state, and calls `searchCompanies()`. Small components show the input, filters, messages and cards. Search logic lives in `src/lib` without React, so I can test it alone. There is no backend.

**Explain the search flow.** I clean the text (case, punctuation, Pvt to Private). For each company I check number, then name, then old name, then close spellings. Results are ranked, filters are applied last, and `App` shows cards or a helpful message.

**Why React?** Search, filters and results change together, and React redraws the right parts.

**Why CSV?** The data was provided as CSV and only 600 rows. No database is needed.

**What is PapaParse?** A library that reads CSV text safely, including commas inside quoted values, and returns objects.

**How did you use AI?** I used Claude step by step: requirements, data check, design, stack, layout, search, filters, edge cases and a review. I checked its output by running commands and tests.

**What mistakes did AI make?** Files were placed in the wrong folders because they were sent separately. An early filter design could show a wrong guess. A review found `tata steel` matching Tarangini. A test could pass on empty results. (Section 8.)

**How did you test?** 23 automated tests, a data audit of all 600 rows, and browser checks of the layout, filters and failure cases.

**Challenges?** Running the project from the right folder, tuning typo rules so results stay relevant, and repeated company names.

**What next?** Deploy, save searches in the URL, add skeleton loading and finish the phone checks.

## Facts I Must Verify Before My Interview

- Whether you deployed, which host, and the live link. This document does **not** support GitHub Pages, a Vite base path or GitHub Actions.
- That the repository is public, all code is pushed, and `ai-chats/` holds exported Markdown chats that show your own messages in full.
- That your local project has the latest files (`company-search-latest.zip`, including the `tata steel` and `gro` fixes) and that `npm test` shows 23 passing.
- What caused the blank page after the UX update, and whether it is fixed.
- Whether the Vite `command-lock` error is fixed.
- The look of the site on your phone and laptop. I did not review the design by eye or finish the 320 and 390 px checks.
- The cause of the audit script’s one failure (the audit file is outside the project and not part of your submission).
- Your own installed versions (`npm ls --depth=0`).
- The video requirements: your screenshots cut off the video instructions, and the length quoted there was “about 5 minutes, 10 at most”, not 5 to 7.
- The deadline against your own clock: the assignment says Tuesday, 29 December, 11:59 pm India time.
