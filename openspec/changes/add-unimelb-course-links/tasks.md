# Tasks

## 1. Model and rule

- [x] 1.1 Add `path`, `via` and optional `code` to the row type and loader (code optional only for `via: name`; course-code uniqueness skipped for `unimelb`); verify loader tests
- [x] 1.2 Add the `unimelb` rule, the audience guard and handbook link, `RULE_CHECKED_ON.unimelb` and the finder URL; verify precision per `via`
- [x] 1.3 Add the Melbourne structure note (`PROVIDER_NOTES`) to bridged and fallback links and to the link text; verify the text names the pages and read date and has no figure

## 2. Data

- [x] 2.1 Read the sitemap and the course pages in a real browser (robots.txt honoured, 3 to 5 s apart, stop on a bot check); verify counts
- [x] 2.2 Add `scripts/course-links/build-unimelb.mjs` and generate `data/course-links/unimelb.yaml`; verify every CRICOS code is a live Melbourne course in `intl_courses`

## 3. Text, docs and records

- [x] 3.1 Add the structure note handling to the `domestic-course-research` and `intl-course-finder` skills (neutral wording); verify the guidance and plugin checks
- [x] 3.2 Update `docs/course-links.md`, `docs/data-rights.md` and `src/core/rights.json`, `docs/course-gaps.md` and `CHANGELOG.md`; verify the rights tests
- [x] 3.3 Check the data licence is still current before shipping: Melbourne's robots.txt re-read (allows /find/); its site terms page was not read, noted for the legal view

## 4. Verification

- [x] 4.1 Tests for the loader, the rule, the note and the generator inputs; run lint, typecheck, guidance, plugin and the full suite
- [x] 4.2 Real tool path for one undergraduate and one graduate Melbourne course; open the links in a real browser and confirm title and CRICOS code
- [ ] 4.3 After the dev host rebuilds, ask an international Melbourne question on askrighto-next and confirm the host selects the International view and states the structure
