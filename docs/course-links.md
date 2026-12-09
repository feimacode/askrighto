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
| RMIT (`00122A`) | no guide: its own program pages and sitemap | 296 (all from a plan table that printed the CRICOS code) | the plain program address under `/study-with-us/levels-of-study/`; course |
| UQ (`00025B`) | no guide: its own program pages and sitemap | 299 (all from a page that printed the CRICOS code) | `study-options/programs/<slug>-<code>?studentType=international\|domestic`; course |
| La Trobe (`00115M`) | no guide: its own handbook pages (`handbook.latrobe.edu.au`) and course pages | 232 (107 with a verified course page slug) | `www.latrobe.edu.au/courses/<slug>#/overview?studentType=int\|dom&year=2027`; else the handbook page `/courses/2027/<code>`; course for every row (the handbook page printed the CRICOS code) |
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

## La Trobe (handbook pages)

`data/course-links/latrobe.yaml` (change `add-latrobe-course-links`). No pairing guide was available, so the pairs come from La Trobe's handbook: each course code's page (`https://handbook.latrobe.edu.au/courses/2027/<code>`, case-insensitive) holds `cricos_code` in its data and a title "<Course> - <Campus> (<code>)".

1. `node scripts/course-links/scan-latrobe.mjs results.jsonl` reads the 2027 course codes from the handbook sitemap and each page, plain HTTP, 5.2 seconds apart (the handbook's robots.txt allows everything; `www.latrobe.edu.au` asks for a 5 second crawl delay), writing a line per course and resuming where it stopped. It skips online, Singapore and numeric (VET) codes, which carried no CRICOS code in earlier reads. 451 pages were read on 7 Dec 2026 (393 with a CRICOS code).
2. In a real browser (plain fetches of `www.latrobe.edu.au` get a bot check), fetch `https://www.latrobe.edu.au/courses/<slug>` for each Melbourne-campus course name, 5 seconds apart; keep the slug only where the page stays at that address and its title equals the course name (104 of 172; a wrong slug redirects to another course).
3. `node scripts/course-links/build-latrobe.mjs --scan scan.json --marketing slugs.json` (read-only database check) writes the file: 244 live La Trobe CRICOS courses in `askrighto_dev`, 232 written, 107 with a slug. One CRICOS code is shared by a course's campus codes (Melbourne, Bendigo, Mildura, Shepparton, Albury-Wodonga, Sydney); the Melbourne (Bundoora) code is kept. The rows left out (161 handbook codes) are campus duplicates and CRICOS codes that are not live La Trobe courses in the register.

The course page is an application: the part of the link after `#` sets the view (`studentType=int` or `dom`) and the year, the server never sees it, and the page adds a location (Melbourne, `BU`, by default). The international view prints "Course information for international students" and the CRICOS code. La Trobe keeps the view in the browser, so every link carries the fragment. A course whose slug was not verified links to its handbook page, which prints the CRICOS code but is not split by domestic and international students. No structure note is added for La Trobe: nothing in its arrangement needed one beyond the campus note.

## UQ (program pages)

`data/course-links/uq.yaml` (change `add-uq-course-links`). UQ's international guide carries no codes, so the pairs come from its program pages. `node scripts/course-links/scan-uq.mjs results.jsonl` reads the 349 program pages in UQ's sitemap (`/study-options/programs/<slug>-<program code>`), plain HTTP, 3.2 seconds apart (robots.txt does not disallow the path and sets no crawl delay), writing a line per page and resuming where it stopped; each page's HTML holds `<dd data-cricos-codes>` and the program code. `node scripts/course-links/build-uq.mjs --scan results.jsonl` keeps the pages whose CRICOS code is a live UQ course in `intl_courses` (299 of 376 live courses; 314 pages printed a CRICOS code, 35 did not; 15 pages were dropped: 6 whose CRICOS code is not a UQ course in the register and 9 on campus or variant programs that share a CRICOS code with a program already kept).

View: the server returns the same page shell for `?studentType=international` and `?studentType=domestic` (the text reads "I'm a domestic student" in the raw HTML for both), so the international content appears only after the page's script runs in a browser, which is why the link says to use a browser even though UQ does not block fetches. In a browser the parameter sets the indicator beside the title ("I'm an international student" or "I'm a domestic student"); the choice stayed in force on a later program page opened without the parameter, so every link carries it. The international view asks for selections (where the qualification is from, the qualification) before it shows an entry score and shows a placeholder 0000 until then; the link text tells the host not to quote the placeholder. A program offered on several campuses can have campus variants with their own program codes that share one CRICOS code; the first page in the sitemap is kept. No structure note is added for UQ.

## RMIT (program pages)

`data/course-links/rmit.yaml` (change `add-rmit-course-links`). RMIT's HE course list carries no CRICOS codes, so the pairs come from its program pages. `node scripts/course-links/scan-rmit.mjs results.jsonl` reads the 311 program pages in RMIT's sitemap (`/study-with-us/levels-of-study/<level>/<type>/<name>-<plan code>`, excluding online and skill sets), plain HTTP, 3.2 seconds apart (robots.txt sets no crawl delay and disallows `/search?*` and `/archived/programs/`, which the script never touches), one line per page, resuming where it stopped. The plan table prints `CRICOS <code>` per plan. `node scripts/course-links/build-rmit.mjs --scan results.jsonl` keeps live RMIT courses in `intl_courses`: 296 of 502 live courses (285 pages printed a CRICOS code and 26 did not; 4 pages print several, for example the Bachelor of Science (Honours) lists 9 for its majors, so each live code is a row with the same plan code and path; 2 pre-university pages were dropped because their CRICOS codes are not RMIT's in the register).

View: the page HTML holds both the domestic text (ATAR entry score, Commonwealth Supported Places) and the international text (entry score "See admissions", AU$ fees, academic and English requirements), and returns the same HTML with or without the cookie, so a plain fetch mixes the two views. A script shows one view from the cookie `domesticOrInternational` (default domestic, 90 days, path `/`), which the page's own "Student type:" control sets (a radio group; a first-visit modal offers "Switch to international content"). No URL parameter was found, so the link cannot carry the view: the link text says to select International under Student type, check the summary (Entry score: See admissions, AU$ fees) and report the view. Verified earlier (E4, 4 Dec 2026): setting the cookie to `international` and reloading changed the entry score line, fees, prerequisites and English text; the cookie value is read by the page's script on load. Not verified: clicking the control itself in the automated browser (a scripted click did not switch the view). A program page lists several plans (campuses, plan years) with their own CRICOS codes; the plan line that shows the course's CRICOS code identifies it. No structure note is added for RMIT.
