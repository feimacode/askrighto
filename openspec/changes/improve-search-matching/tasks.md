# Tasks

Built 30 Nov 2026 (items ticked). Items still open need the WSL, real data or host runs.

## 1. Build

- [x] 1.1 Add `src/core/search/` with `normalise`, `tokens`, filler words, `compileQuery` and `scoreRecord` (exact, prefix, synonym, typo, keyword). Unit tests for each rule, including the four-letter no-typo rule
- [x] 1.2 Add `synonyms.json` with a `source` for each group; seed from ASCED fields of education and ANZSCO titles; test that every group has a source
- [x] 1.3 Move `src/courses/catalogue.ts` `filterCourses` onto the matcher; place words become a soft campus match; add `keywords` to `search_domestic_courses`; evidence and `matchAll` in rows
- [x] 1.4 Move `intl-tools.ts` `applyFilters` text part onto the matcher; keep `thinHelp` working; add `keywords`; rank by score then name
- [x] 1.5 Move `find_occupations` onto the matcher; replace `suggest` with the shared near-match helper; add `keywords`
- [x] 1.6 Empty-result messages: unmatched terms plus near matches, in all three tools
- [x] 1.7 Update tool descriptions to tell the host to pass synonyms in `keywords`; update the course and career skills and `docs/areas/*`
- [x] 1.8 Build `test/search/misses.json` (Iven's examples first: "doctor", "nursing degree in Melbourne", "software developer", plus must-not-match cases) and the recall test with the floor
- [ ] 1.9 Add eval prompts for loose queries to `docs/evals.md`; run the answer-review skill on the new wording
- [x] 1.10 Measure result size and scoring time on the full 13k-course dataset; record both in the PR

## 2. Checks (WSL, real data)

- [ ] 2.1 Run the miss set against real CRICOS data in `askrighto_dev`; record recall before and after
- [ ] 2.2 Review the synonym table with Iven; trim groups that overreach
- [ ] 2.3 Host runs (Claude, ChatGPT, Gemini): does the host fill `keywords`, and are partial results readable?

## 3. Decision gate

- [ ] 3.1 If recall is under the floor after 2.1, open `add-semantic-search` (build-time vectors, static file, VM memory check first). Otherwise record that embeddings are not needed
