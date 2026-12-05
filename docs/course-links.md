# Course link bridge

The course tools return a `pageLink` beside the older `courseSearchUrl` and `providerWebsite` fields. For three pilot universities (Monash, UNSW, UTS) it points at the course's own page, or a candidate for it; for every other course it is the provider's search link or website, labelled as such. Change: `openspec/changes/add-course-code-bridge`. Research: `docs/research/course-link-experiments-2026-12-04.md`.

## What is stored

`data/course-links/<provider>.yaml`: one file per pilot university. A header (provider id, link rule, the guide's name, edition and read date, generation date) and rows `{ cricos, code, name }`: the CRICOS course code, the university's own course code and the course name (as printed in the guide, completed from the CRICOS name where the printed line wrapped). Nothing else: no course facts, no guide text. Source: each university's own published international course guide; the rights entry is `course-link-index` in `docs/data-rights.md` (Iven's decision of 6 Dec 2026; the legal view is still open).

| Provider | Guide | Rows | Link rule |
|---|---|---|---|
| Monash (`00008C`) | 2027 International Undergraduate Course Guide | 55 | `find-a-course/<code lower case>` (redirects to the canonical page; verified for 56 of 56 codes on 4 Dec 2026), international adds `?international=true`; handbook link `handbook.monash.edu/<year>/courses/<CODE>` |
| UNSW (`00098G`) | 2027 International Student Guide | 258 | `study/{undergraduate\|postgraduate}/<name slug>`, a candidate (3 of 3 live-checked) |
| UTS (`00099F`) | 2027 International Undergraduate Course Summary Table | 52 | `courses/<name slug>`, a candidate (3 of 3 live-checked) |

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
