## Context

Research of 4 to 6 Dec 2026 and the pilot (`add-course-code-bridge`): Melbourne publishes no guide that pairs codes, but its course pages are listed in an official sitemap (`/sitemaps/find-a-course.xml`: 29 undergraduate, 10 honours, 13 honours specialisation, 408 graduate course pages and more), robots.txt allows `/find/`, and the page's data holds `meta course_code` (for example `MC-NURSC`) and the CRICOS code. In the International students view the page prints "Course code: B-ARTS, International VTAC code: 3800538003, CRICOS code: 002167E" (read 6 Dec 2026). The Domestic / International option is a pair of radio inputs under "Showing information for"; the page opens in Domestic, the URL does not change, and the choice stayed selected on the next course page in the same browser. Plain fetches of Melbourne are answered with a bot check (Cloudflare), so the pages are read in a browser. Handbook pages are `https://handbook.unimelb.edu.au/courses/<code lower case>` (checked for `mc-nursc`).

## Goals / Non-Goals

**Goals:** link every Melbourne CRICOS course that has a page in the official sitemap; label page-verified rows `course` and name-matched rows `candidate`; say which view the page must be in; hand the host an honest note on Melbourne's structure.

**Non-Goals:** reading every page; other universities; any course fact.

## Decisions

1. **Pair from pages first, then by exact name.** The scan reads the undergraduate and honours pages, every graduate page whose name is ambiguous in CRICOS (the same name registered more than once), and a spread sample of the graduate pages; each printed course code and CRICOS code come from the same page. The remaining CRICOS courses are paired only when the slug of the CRICOS name equals exactly one sitemap page and exactly one CRICOS course carries that name. Alternative: read all ~450 pages (about 25 minutes of requests); rejected for the first pass as unnecessary load.
2. **Row shape.** `{ cricos, code?, name, path, via }`; `code` is optional only for `via: name`. One Melbourne course code may appear with several CRICOS codes (a page can print more than one), so the course-code uniqueness check is skipped for the `unimelb` rule.
3. **Rule.** URL from `path`; handbook link from `code`; `readWith: browser`; audience guard says the International students option must be selected and that the CRICOS code is printed in that view; `verifyBy` carries the course code and, for the international audience, the CRICOS code.
4. **Structure note.** A constant per provider in `rules.ts` (`PROVIDER_NOTES`), written from the pages read on 6 Dec 2026 (the Melbourne curriculum page and the nurse, lawyer and doctor pathway pages), with their links, added to bridged and fallback links. It states structure only and no figures. Alternative: put it in the skills only; rejected because the host sees the tool result at the moment of use.
5. **Generator.** `scripts/course-links/build-unimelb.mjs` takes the browser scan and the name matches as JSON, checks every CRICOS code against `intl_courses` (read-only), and writes the YAML. The scan itself is a browser step recorded in `docs/course-links.md`, because plain fetches are bot-checked.

## Risks / Trade-offs

- A `via: name` page may not print the same CRICOS code (not read): labelled `candidate`, and the host checks the page.
- Melbourne can rename or retire courses; CRICOS lists courses the sitemap no longer has (147 of 428 had no page). Those keep the provider link.
- The structure note is written from three kinds of pages and must be re-read when Melbourne changes them; the read date is in the note.
- The view option stays selected in one browser, which could carry the wrong view to a later question; the audience guard makes the agent check each time.
