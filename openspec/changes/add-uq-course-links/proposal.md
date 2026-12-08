## Why

Iven asked on 8 Dec 2026 to take the University of Queensland next. Its program pages carry the program code in the URL and print the CRICOS code in the program details, its own sitemap lists them, and plain HTTP works, so the pairs can be read by a resumable script with no browser approvals. The view (international or domestic) is applied by the page's script after it loads, so the link must say that a browser is needed for the right view.

## What Changes

- Add `data/course-links/uq.yaml` (provider `00025B`): rows `{ cricos, code, name, path, via: page }`; `code` is the four-digit program code, `path` the program page path (`<slug>-<code>`) from UQ's sitemap, `via: page` because the page printed the CRICOS code.
- Add `scripts/course-links/scan-uq.mjs` (resumable, plain HTTP, 3.2 seconds apart, results written as it goes) and `build-uq.mjs`.
- Add a `uq` link rule: `https://study.uq.edu.au/study-options/programs/<path>?studentType=international|domestic`, precision `course`, audience guard on UQ's "I'm an international student" / "I'm a domestic student" indicator, browser-first for the view (not because UQ blocks fetches), a note that the choice is kept in the browser and the parameter stays on every link, and that one CRICOS code covers a program offered on several campuses.
- Allow one program code to appear with several CRICOS codes for `uq`; tests, docs, rights entry text, CHANGELOG. No structure note.

Data source and licence: UQ's own public program pages and sitemap (robots.txt does not disallow `/study-options/programs` and sets no crawl delay); only program codes, CRICOS codes, names and page paths are kept. Recorded under `course-link-index` (still `cleared_pending_legal_view`). Hosts affected: Claude, ChatGPT, Gemini (tool result text).

Out of scope: other universities; any course fact; majors and course (subject) pages.

## Capabilities

### Modified Capabilities

- `course-link-bridge`: adds the UQ rule.
