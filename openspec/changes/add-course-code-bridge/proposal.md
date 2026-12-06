## Why

Today the course tools hand a host the provider's home page or finder page for a course (`courseSearchUrl`, `providerWebsite`). The research of 4 to 5 Dec 2026 (`docs/research/course-link-experiments-2026-12-04.md`) found that 79% of international courses link to a home page or nothing, and that three universities publish their own international course guide with the university course code beside the CRICOS course code: Monash (55 pairs), UNSW (258) and UTS (52, undergraduate). For Monash the course code alone reaches the course page (56 of 56 codes redirect to the canonical find-a-course page). A host assistant that is sent straight to the right page, and told how to check it is the right one, answers faster and wrongs fewer people.

Iven decided on 6 Dec 2026 to pilot the bridge for these three universities and to store the mapping as an index of identifiers and URLs only.

## What Changes

- Add a small link index per pilot university, `data/course-links/<providerId>.yaml`: for each course, the CRICOS course code, the university's own course code and the course name as printed in the guide (used for matching and for building a slug only), plus the file's source name, edition year, read date and generation date. No course facts and no PDF text.
- Add a generator script that builds those files from the guide PDF's extracted text. The PDFs stay outside the repo.
- Add a link-rule module with one rule per pilot provider that turns a row into a `pageLink`.
- Add `pageLink` beside the existing `courseSearchUrl` and `providerWebsite` fields on `search_domestic_courses`, `get_domestic_course`, `search_international_courses`, `get_international_course` and `get_international_entry_checklist`: `{ url, precision, audience, method, checkedOn, verifyBy, modeNote? }`. Existing fields stay (no breaking change). Courses not in the bridge keep the provider link, labelled `provider`.
- Say which mode a page must show (domestic or international) and tell the agent to state which mode it read.
- Add a verify step and a browser-first ladder to the course instructions and to the `domestic-course-research` and `intl-course-finder` skills.
- Record the decision and the source in the rights register (`src/core/rights.json`, `docs/data-rights.md`).

Data source and licence: each university's own published international course guide (Monash 2027 International Undergraduate Course Guide, UNSW 2027 International Student Guide, UTS 2027 International Undergraduate Course Summary Table), used only to read pairs of identifiers; nothing else is copied. Recorded as Iven's decision of 6 Dec 2026. Refresh cadence: yearly, when the university publishes the next edition, with a check of the link rules before each release. Review by 1 Aug 2027.

Hosts affected: Claude, ChatGPT and Gemini all receive the new `pageLink` field through the same tools; the wording changes in the skills reach the Claude plugin bundle.

Out of scope:

- Universities other than Monash, UNSW and UTS (Deakin, QUT, Melbourne and La Trobe have guides that could not be downloaded; Sydney's guide is disallowed by its robots.txt; UQ and RMIT guides carry no pairs).
- Fetching or reading any university page from the server. The server only builds links; the user's own browsing assistant reads the page.
- Entry requirements, fees, scores or any other course fact.
- A crawl of university sites to build more pairs.
- Postgraduate pairs for UTS (its table is undergraduate only) and any course not in the guide.

## Capabilities

### New Capabilities

- `course-link-bridge`: the link index (what a row holds, where it comes from), the per-provider link rules and their precision labels, the `pageLink` object on the five course tools, mode handling, and the verify step for the agent.

### Modified Capabilities

(none: `openspec/specs/` holds no course capability yet; the existing course tool behaviour is unchanged and gains one field.)

## Impact

- Code: new `src/courselinks/` (loader, rules, types), edits to `src/tools/course-common.ts`, `src/tools/course-tools.ts`, `src/tools/intl-tools.ts`, `src/courses/instructions.ts`, `src/intl/instructions.ts`, `src/courses/notice.ts` and `src/intl/notice.ts` if the notice wording needs the verify line.
- Data: `data/course-links/monash.yaml`, `unsw.yaml`, `uts.yaml` (copied into the image with the rest of `data/`).
- Scripts: `scripts/course-links/build.mjs` plus the probe scripts and research report carried over from `claude/course-link-experiments`.
- Rights: `src/core/rights.json`, `docs/data-rights.md`.
- Skills: `plugin/skills/domestic-course-research`, `plugin/skills/intl-course-finder` (and the internal copies the repo keeps, rebuilt with `npm run plugin:build` only if the plugin check requires it).
- Tests: `test/courselinks/`, plus the existing course and international tool tests.
- No database change and no new dependency.
