## Why

Iven asked on 7 Dec 2026 to take La Trobe University next (after Monash, UNSW, UTS, Melbourne and QUT). La Trobe's handbook has one page per course code and prints the CRICOS code in the page data, and its marketing course pages show a domestic or international view set by the part of the address after `#`. No international course list PDF was available on the machine, so the pairs come from the handbook pages themselves.

## What Changes

- Add `data/course-links/latrobe.yaml` (provider `00115M`): rows `{ cricos, code, name, path?, via }`. `code` is the handbook course code (for example `HB003`) read from a handbook page that printed the CRICOS code (`via: page`); `path` is the course slug on `www.latrobe.edu.au/courses/` where that page was fetched and its title matched the course name (Melbourne campus rows only).
- Add a `latrobe` link rule: with a `path`, `https://www.latrobe.edu.au/courses/<slug>#/overview?studentType=int|dom&year=2027` (precision `course`) and the handbook page as `handbookUrl`; without a `path`, the handbook page `https://handbook.latrobe.edu.au/courses/2027/<code>` (precision `course`, labelled a structure and code check, not the entry requirements page). Audience guard on La Trobe's "Course information for international / domestic students" text; browser-first; a note on campuses and the stored view.
- Add `scripts/course-links/build-latrobe.mjs` and allow a plain slug as `path`.
- Tests, docs, rights entry text and CHANGELOG. No structure note for La Trobe: nothing in its arrangement needed one beyond the campus note.

Data source and licence: La Trobe's own public handbook and course pages, read in a real browser at 5 seconds or more between requests (its robots.txt asks for a crawl delay of 5 on `www.latrobe.edu.au`; `handbook.latrobe.edu.au` allows everything); only course codes, CRICOS codes, names and page slugs are kept. Recorded under `course-link-index` (still `cleared_pending_legal_view`). Refresh: yearly. Hosts affected: Claude, ChatGPT, Gemini (tool result text).

Out of scope: other universities; reading any course fact; research degrees without a CRICOS code.

## Capabilities

### Modified Capabilities

- `course-link-bridge`: adds the La Trobe rule.

## Impact

Code: `src/courselinks/{rules,load,types}.ts`, `scripts/course-links/`, tests. Data: `data/course-links/latrobe.yaml`. Docs and records: `docs/course-links.md`, `docs/data-rights.md`, `src/core/rights.json`, `docs/course-gaps.md`, `CHANGELOG.md`.
