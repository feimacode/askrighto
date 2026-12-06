## Why

`add-course-code-bridge` links CRICOS courses to course pages for Monash, UNSW and UTS, each from a guide that pairs the codes. Iven asked on 6 Dec 2026 to tackle the universities without such a guide one by one, starting with the University of Melbourne: it offers a limited set of undergraduate and graduate courses, and its course pages print the course code and the CRICOS code together in the international view. Melbourne also structures study differently from most Australian universities (a bachelor's degree first, professional routes through graduate degrees), which a host agent must be told so it does not assume a professional degree can start from school.

## What Changes

- Add `data/course-links/unimelb.yaml`: rows `{ cricos, code?, name, path, via }` built from Melbourne's own pages. `via: page` rows come from a course page that printed the course code and the CRICOS code together (read in a real browser); `via: name` rows come from an exact, unique match of the CRICOS course name to a course page in Melbourne's own sitemap (page not read, so labelled a candidate). The page path comes from the sitemap `https://study.unimelb.edu.au/sitemaps/find-a-course.xml`.
- Add a `unimelb` link rule: `https://study.unimelb.edu.au/find/courses/<level>/<slug>/` (precision `course` for `via: page`, `candidate` for `via: name`), a handbook link `https://handbook.unimelb.edu.au/courses/<code>` where the code is known, an audience guard for the page's Domestic / International students option, and a browser-first read.
- Add a provider structure note for the University of Melbourne to every Melbourne `pageLink`, written from the university's own pages, with their links and the read date, telling the host to read them, to say when a course is graduate-entry and what its page gives as the entry route, and not to assume a professional degree can start straight from school.
- Add `path` and `via` to the allowed row fields, make `code` optional for `via: name` rows, and allow one course code to pair with more than one CRICOS code for Melbourne.
- Add `scripts/course-links/build-unimelb.mjs`, tests, docs, the rights entry text and the CHANGELOG.

Data source and licence: the University of Melbourne's own public course pages and sitemap, read in a real browser at a polite pace (robots.txt allows `/find/`); only course codes, CRICOS codes, names and page paths are kept. Recorded under the existing `course-link-index` rights entry (still `cleared_pending_legal_view`, Iven's decision of 6 Dec 2026). Refresh cadence: yearly or when the sitemap changes. Hosts affected: Claude, ChatGPT and Gemini (tool result and skill text).

Out of scope: other universities; reading entry requirements or any course fact on the server; a crawl of every course page (a sample plus the undergraduate and honours pages are read; the rest are paired by exact name).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `course-link-bridge`: adds the Melbourne rule, the page-or-name pairing, and the provider structure note.

## Impact

- Code: `src/courselinks/{types,load,rules}.ts`, `scripts/course-links/`, tests under `test/courselinks/`.
- Data: `data/course-links/unimelb.yaml`.
- Docs: `docs/course-links.md`, `docs/data-rights.md`, `src/core/rights.json`, `docs/course-gaps.md`, `CHANGELOG.md`.
- Skills: `domestic-course-research`, `intl-course-finder` (the structure note and its handling).
