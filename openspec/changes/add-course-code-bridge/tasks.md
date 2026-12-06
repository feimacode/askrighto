# Tasks

## 1. Data model and loader

- [x] 1.1 Add `src/courselinks/types.ts` and `src/courselinks/load.ts`: read `data/course-links/*.yaml` once at start, validate the header (source name, edition, read date, generation date, provider id, rule) and the rows (only `cricos`, `code`, `name`), reject duplicates; verify with a unit test for a good file, a duplicate code, an extra field and a missing header field
- [x] 1.2 Add `linkIndex.find(providerId, cricosCode)` and a provider-level `has(providerId)`; verify lookup by code and the miss case in the same test file

## 2. Link rules

- [x] 2.1 Add `src/courselinks/rules.ts` with the Monash rule (`code-redirect`, precision `course`, international and domestic URLs, handbook URL, verify tokens, mode note); verify the exact URLs for M2006 (international and domestic) and the handbook URL
- [x] 2.2 Add the UNSW and UTS rules (`name-slug`, precision `candidate`, mode notes, verify tokens) and the slug function that refuses a name with "/", brackets or a fragment; verify slugs for the 3 live-checked UNSW and 3 UTS courses and the fallback to `search` for a double degree and a split UTS name
- [x] 2.3 Add `linkFor(providerId, cricosCode, audience, fallbackSearchUrl, websiteUrl)` returning a `pageLink`, with the fallback order `search` then `provider`; verify precision labels (`course` only for Monash, never for a search or candidate link)

## 3. Generator

- [x] 3.1 Add `scripts/course-links/build.mjs` with a parser per provider (Monash, UNSW, UTS) reading an extracted-text file, checking each CRICOS code against `intl_courses` for the provider (read-only), writing `data/course-links/<providerId>.yaml` and a drop report; verify on small fixture text for each provider shape (fixtures hold made-up codes, no guide text)
- [x] 3.2 Re-download the three guides from the official links to a scratch folder (one download each, robots.txt respected; the Monash guide is Iven's copy), extract text, run the generator, and record counts; verify 55 Monash rows, 258 UNSW rows and 52 UTS rows, and that the drop report is empty or explained
- [x] 3.3 Add a `npm run course-links:build` script entry and a short `docs/course-links.md` (how to rebuild, where the PDFs must be, what is and is not stored); verify the doc matches the script

## 4. Tools

- [x] 4.1 Add the `PageLink` type and wire `pageLink` into the domestic tools (`viewOf` in `src/tools/course-common.ts`, search and get) using audience `domestic`; keep `courseSearchUrl`; verify existing course tool tests still pass and a Monash course returns the domestic link
- [x] 4.2 Wire `pageLink` into `search_international_courses`, `get_international_course` and `get_international_entry_checklist` (`src/tools/intl-tools.ts`) using audience `international`; keep `providerWebsite`; verify a Monash course returns the `?international=true` link
- [x] 4.3 Render the link in the tool markdown (link, precision, audience, mode note, source line, "say which mode you read") and in the Inkview card link label; verify the text contains no banned wording (guidance test)

## 5. Instructions and skills

- [x] 5.1 Add the verify step and browser-first ladder block to `src/courses/notice.ts` and `src/intl/notice.ts` and to the server instructions in `src/courses/instructions.ts` and `src/intl/instructions.ts`; verify the instruction tests and the 3-host schema tests pass
- [x] 5.2 Update the `domestic-course-research` and `intl-course-finder` skills (and the internal copies the repo keeps) with the same two items in the skills' own words; run `npm run plugin:check` and, only if it fails, `npm run plugin:build`; verify the plugin packaging test passes

## 6. Rights and records

- [x] 6.1 Add the `course-link-index` entry to `src/core/rights.json` and `docs/data-rights.md` (basis `own_words_facts`, status `cleared_pending_legal_view`, the three guides with edition and read date, the owner decision "Iven, 6 Dec 2026", conditions: identifiers and URL inputs only, no guide text); verify `test/data-rights.test.ts` and `test/rights.test.ts` pass
- [x] 6.2 Check the data licence is still current before shipping: re-read each guide's own terms or footer for reuse notices and the three robots.txt files; record the read date in the rights entry and note anything unclear for the legal view
- [x] 6.3 Update `docs/course-tools.md`, `docs/intl-course-data.md` and `docs/course-gaps.md` (what `pageLink` is, which providers, what is unverified); verify the docs link to the research report

## 7. Tests and verification

- [x] 7.1 Add vitest coverage in `test/courselinks/` (loader, rule per provider, precision labels, audience and mode, fallback, no banned wording); run lint, typecheck and the tests for what changed, then re-run only failures
- [x] 7.2 Run the real tool path locally against `askrighto_dev` (read-only) for 2 Monash, 1 UNSW and 1 UTS course and record the returned `pageLink`; verify the output matches the rules
- [x] 7.3 Open the two Monash links in a real browser and confirm the final page title and, on the handbook link, the CRICOS code; re-run the 56-code redirect check and the 3 + 3 UNSW and UTS page checks; record dates and results in the research report
- [ ] 7.4 Run the international and domestic prompt sets once (needs a host model; not run in this session) and confirm every course link in the answers comes from a `pageLink` and that an unverifiable page leads to the search link

## 8. Follow-up from the first dev test (6 Dec 2026)

Iven tested the askrighto-next plugin on the dev host: the agent tried plain page fetches of the Monash links, which Cloudflare answers with a bot check, did not move to a browser tool, and then quoted the domestic page for an international question.

- [x] 8.1 Add `readWith` and `howToRead` to `pageLink` (browser for Monash, UNSW and UTS; either for finder and provider links) and print "How to read it" first in the link text; verify the unit tests
- [x] 8.2 Replace the "browser connector if the host has one, otherwise a page fetch" wording in the notices, server instructions and the two skills with browser tool first, retry in the browser when a fetch fails, give the link and stop with no browser, never read the other mode's page; verify the instruction and plugin tests
- [ ] 8.3 After the dev host rebuilds, re-run the same Monash question on askrighto-next and confirm the agent moves to a browser tool; record the outcome
