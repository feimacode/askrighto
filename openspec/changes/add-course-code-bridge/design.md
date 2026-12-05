## Context

The course tools already return the provider's finder page (`courseSearchUrl` on the domestic tools, `providerWebsite` on the international ones) and a reading checklist. Since 27 Nov 2026 domestic course facts are index-only, so a host's browsing assistant reads the university page. The 4 to 5 Dec 2026 experiments (`docs/research/course-link-experiments-2026-12-04.md`) showed what a better link needs:

- Monash: the guide pairs course code and CRICOS code for 55 courses (55 of 55 in `intl_courses`, names agree). `/find-a-course/<code lower case>` redirected to the canonical page for 56 of 56 codes (the canonical slug is a composed key and cannot be derived from the title). `?international=true` switches the page to the international entry requirements; it is not remembered on the next page. The handbook page `handbook.monash.edu/2027/courses/<CODE>` prints the CRICOS code.
- UNSW: the guide has a "Program, Program code, CRICOS code" table (258 rows, all in the register). A bare program code is a 404. The course page `/study/{undergraduate|postgraduate}/<name-slug>` prints program code and CRICOS code; the name slug opened for 3 of 3 courses tested. The mode is a page control stored in the browser, not in the URL.
- UTS: the summary table gives course code and CRICOS code for 52 undergraduate courses. A bare course code gives a "course not found" page. `/courses/<name-slug>` opened and printed both codes for 3 of 3 courses tested. An unknown slug returns a 200 "course not found" page, so a 200 proves nothing.

Constraints: rule 1 (every fact traces to a lookup or an official page), rule 2 (index-only for domestic course facts; the user's assistant reads the page), rule 3 (stateless), the three hosts' strict tool schema rules, and no breaking change to existing tool results.

## Goals / Non-Goals

**Goals:**
- Return a link that reaches the course's own page for the pilot providers, with an honest precision label.
- Say which mode the page must show and how to confirm it is the right page.
- Keep the stored data to identifiers and URL inputs, rebuildable from the guide.
- Keep the change small: one data folder, one rules module, one field on five tools, wording in instructions and two skills.

**Non-Goals:**
- Reading or fetching any university page on the server.
- Linking more universities or building pairs by crawling.
- Any course fact (scores, fees, prerequisites).

## Decisions

1. **Data as YAML rows in `data/course-links/<providerId>.yaml`.** Provider data in this repo is YAML (`data/courses/`), the image copies `data/`, and nothing needs the database for a few hundred rows. A file holds a header (`providerId`, `source` name, `edition`, `readOn`, `generatedAt`, `rule` name) and `courses: [{ cricos, code, name }]`. `name` is the name as printed, kept only for slug building and for reviewing a diff. Alternative: a database table, rejected because rule 3 allows database content only for energy plans and the data is small and rebuildable from the guide.

2. **Build from extracted guide text, outside the repo.** `scripts/course-links/build.mjs <provider> <text file>` parses one provider's text (a small parser per provider, using the line shapes the research found: Monash "COURSE CODE: x CRICOS CODE: y" under a title; UNSW "name, program code, CRICOS code, duration..."; UTS "course code, CRICOS code, name..."), checks every CRICOS code against `intl_courses` through the existing store reader, drops unknown ones with a report, and writes the YAML. The PDFs and their text stay in a scratch folder (extraction uses `pypdf` or `pdftotext`; documented, not a dependency). Rows from a wrapped or split line are dropped from slug building rather than guessed.

3. **Rules in `src/courselinks/rules.ts`, one function per provider.** A rule takes `(row, audience)` and returns `{ url, precision, method, modeNote?, verifyBy }`:
   - Monash: precision `course`; method `code-redirect`; international URL `https://www.monash.edu/study/courses/find-a-course/<code lower case>?international=true`, domestic URL the same without the parameter; `verifyBy` = title words from the course name and, on the handbook link, the CRICOS code. A second, handbook link `https://handbook.monash.edu/<edition year>/courses/<CODE>` is returned as `handbookUrl` because it is the page that prints the CRICOS code.
   - UNSW: precision `candidate`; method `name-slug`; URL `https://www.unsw.edu.au/study/undergraduate/<slug>` (level from the guide section when known, else search); `modeNote` names the page control for the other mode; `verifyBy` = CRICOS code and program code, both printed on the page.
   - UTS: precision `candidate`; method `name-slug`; URL `https://www.uts.edu.au/courses/<slug>`; `verifyBy` = CRICOS code and course code; note that a "course not found" title means the slug missed.
   Slug = lower case, "&"/punctuation removed, words joined by hyphens; a name with a "/" (double degree), a bracketed part or a split fragment returns the `search` link instead. Alternative: label UNSW and UTS `course` after the 3 live checks; rejected because 3 of 258 and 3 of 52 is not a verification of the rule.

4. **`pageLink` shape.** `{ url, precision: "course"|"candidate"|"search"|"provider", audience: "international"|"domestic", method: "code-redirect"|"name-slug"|"finder"|"home", checkedOn, verifyBy: { titleContains: string[], cricosCode?: string, codeShownOn: "course page"|"handbook page"|"not shown" }, modeNote? }`. `checkedOn` is the date the rule was last checked on the live site, a constant per rule in the module, not the generation date. The existing `courseSearchUrl` and `providerWebsite` stay. Fallback order for a course not in the bridge: provider `searchUrl` or `coursesUrl` as `search`, else the website as `provider`.

5. **Audience from the tool, not the user.** The international tools build `international` links and the domestic tools `domestic` links. Where the rule has no URL mode (UNSW, UTS), `modeNote` says which mode the page opens in and how to switch. Every result tells the agent to state which mode it read.

6. **Lookup by CRICOS code.** The domestic catalogue course already carries `cricosCode`, and the international courses are keyed by it, so both sides call one `linkFor(providerId, cricosCode, audience)` function. A course whose provider has no index file, or whose code is not in it, falls through to the provider link. The loader reads the YAML once at start, like the course catalogue.

7. **Grounding and sources.** Each `pageLink` sits in a result that already carries the CRICOS source URL and as-of date. The link index adds its own source line (guide name and edition, read date) to `pageLink` through `checkedOn` and a `source` string on the loader, shown in the tool markdown ("Link from <university>'s own <edition> guide, rule checked <date>"). No figure comes from a link; the agent reads figures on the university page and quotes them with the page link and the time read, labelled as read by the assistant (rule 1).

8. **Verify step and ladder in the shared instruction text.** One short block in `src/courses/notice.ts` and `src/intl/notice.ts` (reused by both tool families): use a browser connector if the host has one, else page fetch; check the title (and the CRICOS code where `verifyBy` says it is shown) before quoting; if it fails, say so and give the search link; on a bot check, login or empty page give the link and stop; never solve or evade a check; say which mode was read. The two skills repeat it in their own words.

9. **Rights.** A new dataset `course-link-index` in `src/core/rights.json` and `docs/data-rights.md`: owner is each university (their own published international course guide), basis `own_words_facts` (identifier pairs, not text), status `cleared_pending_legal_view` with the owner decision "Iven, 6 Dec 2026" and the condition "identifiers and URL inputs only; no guide text; no course facts". The legal view on storing pairs read from a university's guide is still open and is recorded as such; remove an index file if the view says so.

## Risks / Trade-offs

- A name slug may miss (UTS and UNSW), so `candidate` tells the agent to verify; a miss gives a "not found" page, and the agent then falls back to the search link. The share of misses is unknown beyond the 6 pages tested; a task re-checks a sample from each file.
- A university can change its URLs. `checkedOn` makes the age visible and the release check re-runs the Monash redirect test (56 codes) and the 3 + 3 spot checks.
- Mode confusion: a page that opens in the wrong mode shows the wrong entry text. `audience`, `modeNote` and the "say which mode you read" line limit this, but a host that ignores them can still quote the wrong mode.
- Monash `?international=true` is not remembered across pages; links to a second page must repeat it. The tool builds each link with it.
- The pairs depend on one published edition. Next year's guide may renumber a course; the loader's duplicate and register checks and the yearly rebuild cover it.
- The legal view on holding pairs from a guide is open (see decision 9).
- Cloudflare blocks plain fetches at several universities, so some hosts will only be able to hand the link to the user; the ladder says to stop and give the link.
