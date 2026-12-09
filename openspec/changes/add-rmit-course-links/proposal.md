## Why

Iven asked on 8 Dec 2026 to take RMIT next. Its program pages carry the plan code in the address and print the CRICOS code in the plan table, its sitemap lists them, and plain HTTP works. RMIT chooses the domestic or international view with a cookie set by a control on the page, and the page HTML holds both views' text, so a host must be told how to select the view and that a plain fetch mixes the two.

## What Changes

- Add `data/course-links/rmit.yaml` (provider `00122A`): rows `{ cricos, code, name, path, via: page }`; `code` is the plan code from the address (for example `bp032`), `path` the program page path under `/study-with-us/levels-of-study/` from RMIT's sitemap, `via: page` because the plan table printed the CRICOS code. A program can print several CRICOS codes (plan years, campuses): one row each, same plan code and path.
- Add `scripts/course-links/scan-rmit.mjs` (resumable, plain HTTP, 3.2 seconds apart, never touches `/search?*` or `/archived/programs/`) and `build-rmit.mjs`.
- Add an `rmit` link rule: the plain program address (no parameter can carry the view), precision `course`, an audience guard on RMIT's "Student type:" control and the text each view shows, `readWith: browser` with the reason that the HTML mixes both views, and a note that the cookie `domesticOrInternational` is set by the page's own control and sticks to later pages.
- Allow one plan code to appear with several CRICOS codes for `rmit` and three-segment paths; tests, docs, rights entry text, CHANGELOG. No structure note.

Data source and licence: RMIT's own public program pages and sitemap (robots.txt: no crawl delay; `/search?*` and `/archived/programs/` disallowed and not touched); only plan codes, CRICOS codes, names and page paths are kept. Recorded under `course-link-index` (still `cleared_pending_legal_view`). Hosts affected: Claude, ChatGPT, Gemini (tool result text).

Out of scope: other universities; any course fact; online, skill set and sub-pages.

## Capabilities

### Modified Capabilities

- `course-link-bridge`: adds the RMIT rule.
