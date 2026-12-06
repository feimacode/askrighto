# Course link bridge

The course tools return a `pageLink` beside the older `courseSearchUrl` and `providerWebsite` fields. For three pilot universities (Monash, UNSW, UTS) it points at the course's own page, or a candidate for it; for every other course it is the provider's search link or website, labelled as such. Change: `openspec/changes/add-course-code-bridge`. Research: `docs/research/course-link-experiments-2026-12-04.md`.

## What is stored

`data/course-links/<provider>.yaml`: one file per pilot university. A header (provider id, link rule, the guide's name, edition and read date, generation date) and rows `{ cricos, code, name }`: the CRICOS course code, the university's own course code and the course name (as printed in the guide, completed from the CRICOS name where the printed line wrapped). Nothing else: no course facts, no guide text. Source: each university's own published international course guide; the rights entry is `course-link-index` in `docs/data-rights.md` (Iven's decision of 6 Dec 2026; the legal view is still open).

| Provider | Guide | Rows | Link rule |
|---|---|---|---|
| Monash (`00008C`) | 2027 International Undergraduate Course Guide | 55 | `find-a-course/<code lower case>` (redirects to the canonical page; verified for 56 of 56 codes on 4 Dec 2026), international adds `?international=true`; handbook link `handbook.monash.edu/<year>/courses/<CODE>` |
| UNSW (`00098G`) | 2027 International Student Guide | 258 | `study/{undergraduate\|postgraduate}/<name slug>`, a candidate (3 of 3 live-checked) |
| UTS (`00099F`) | 2027 International Undergraduate Course Summary Table | 52 | `courses/<name slug>`, a candidate (3 of 3 live-checked) |
| QUT (`00213J`) | 2027 International Study Guide (supplied by Iven), cross-checked against QUT's active courses list | 111 (110 with the course page opened in a real browser) | `courses/<name slug>?international` or `?domestic`; course for page-verified rows |
| Melbourne (`00116K`) | no guide: its own course pages and sitemap (`study.unimelb.edu.au/sitemaps/find-a-course.xml`) | 264 (68 from a page that printed course code and CRICOS code together, 196 by exact unique name match) | `find/courses/<level>/<slug>/` (course for page rows, candidate for name rows); handbook `handbook.unimelb.edu.au/courses/<code>` for page rows |

## Precision

- `course`: a rule verified against the live site reaches this course's own page (Monash only).
- `candidate`: built from the course name; the agent must check the page before quoting it (UNSW, UTS).
- `search`: the provider's course search or list page, or the finder when the name cannot give a safe slug (double degrees, brackets, split names).
- `provider`: the provider's home page.

A `search`, `candidate` or `provider` link is never called a course page. `audience` says which mode the link is for; `modeNote` says what to check and which control to use where the mode is not in the URL.

## Rebuilding

The guide PDFs are never committed. Extract each guide's text outside the repo (`pdftotext -layout guide.pdf guide.txt`, or `pypdf`), then, with `DATABASE_URL` pointing at a database that holds the CRICOS international load (read-only use):

```bash
DATABASE_URL=postgres://... npm run course-links:build -- monash /path/to/monash.txt
```

(also `unsw` and `uts`). Every CRICOS code is checked against `intl_courses` for the provider; unknown or expired codes and conflicting pairs are dropped and printed. Rebuild when a university publishes its next guide, then re-check the rules: the Monash redirect for every code, and three pages each for UNSW and UTS. If the legal view says not to hold the pairs, delete the file for that provider: the tools fall back to the provider link.

## Not covered

Deakin, QUT, Melbourne and La Trobe (guides could not be downloaded), Sydney (guide disallowed by robots.txt), UQ and RMIT (guides carry no pairs), and any course not in a pilot guide. The server never fetches a university page: the user's own browsing assistant reads it, checks it against `verifyBy`, and says which mode it read.

## Melbourne (no guide)

Melbourne publishes no guide that pairs the codes, so `data/course-links/unimelb.yaml` is built from its own pages (change `add-unimelb-course-links`):

1. In a real browser (plain fetches are answered with a bot check; robots.txt allows `/find/`), read `https://study.unimelb.edu.au/sitemaps/find-a-course.xml` and keep the course pages (`/find/courses/<level>/<slug>/`).
2. Read a set of those pages 3 to 5 seconds apart. Each page's data holds `meta course_code` and the CRICOS code: these rows are `via: page`.
3. Pair the remaining CRICOS courses only when the slug of the CRICOS name equals one sitemap page and one CRICOS course carries that name: `via: name` (page not read, a candidate).
4. Run `node scripts/course-links/build-unimelb.mjs --scan scan.json --names names.json` with a database that holds the CRICOS load (read-only use).

Melbourne's page opens in the Domestic students view and holds both views behind a "Showing information for" option (Domestic students / International students); the URL does not change and the choice stayed selected on the next page in the same browser. In the international view the page prints the course code, an International VTAC code and the CRICOS code. Every Melbourne `pageLink` carries a short structure note (its bachelor's-then-graduate arrangement and the nursing, law and medicine routes shown on its own pages, with the links and read date).

Counts on 6 Dec 2026: 428 live Melbourne CRICOS courses in `askrighto_dev`; 264 linked (68 page-verified, 196 name-matched); 164 not covered (147 have no page in the sitemap under the same name, 17 share a name with another CRICOS course and were left out unless a page paired them).

## QUT (guide plus active list)

`data/course-links/qut.yaml` (change `add-qut-course-links`). The guide's three pair shapes (course table, entry-requirement tables, course boxes) give 120 distinct pairs. Cross-check against QUT's active courses list (263 courses, read in a real browser): 7 guide course codes are not in the list (BV07, QC15, QC34 to QC37 and QE45) and were dropped, and 2 more (QC07, QC08, QUT College programs) are in the list but their CRICOS codes are not QUT's in the register, so they were dropped too; 80 active-and-approved list courses are not in the guide (59 double degrees and 21 single degrees); of those, 2 (Paramedic Science, Master of Teaching (Early Childhood)) have a live page at the title slug and a register name equal to the list title, so they were added; the other 8 have no page at the title slug and were left out. One CRICOS code printed with two course codes (003491G with BS05 and BV99; 083020J with LW38 and LW39) keeps the code whose printed name equals the register name (BS05, LW38). Page checks: every kept course's slug page was opened in a real browser 3.3 seconds apart and its source held the course code and the CRICOS code (110 of 111; the one double degree has no page link).

QUT pages: `https://www.qut.edu.au/courses/<slug>` with the view in the query: `?international` shows the banner "You are viewing international students' course information" and prints the CRICOS code; `?domestic` shows "You are viewing Australian and New Zealand students' course information". QUT keeps the chosen view for later course pages in the same browser (a page opened without the parameter stayed in the international view), so every link carries its parameter. Plain fetches of QUT get a bot check.

Rebuild: `DATABASE_URL=... npm run course-links:build -- qut guide.txt --active active.txt --verified verified.txt --extra extra.txt` (options described at the top of `scripts/course-links/build.mjs`); the active list, the verification and the extras come from the browser steps above. No structure note is added for QUT: nothing in its course codes or double degrees needed one.
