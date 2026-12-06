## Why

Iven asked on 6 Dec 2026 to take the universities without a pairing guide one by one; QUT is next because its 2027 International Study Guide prints the QUT course code and the CRICOS code for each course, and QUT publishes an active courses list to cross-check against. QUT pages show both codes in their data, so the pairs can be verified on the page.

## What Changes

- Add `data/course-links/qut.yaml` (provider `00213J`): rows `{ cricos, code, name, via? }` read from the guide's course table, entry-requirement tables and course boxes, kept only when the course code is on QUT's active courses list and the CRICOS code is a live QUT course in `intl_courses`; one CRICOS code printed with two course codes is resolved by the printed name equalling the register name, otherwise both are dropped.
- Add a `qut` link rule: `https://www.qut.edu.au/courses/<name slug>?international` or `?domestic`, precision `course` for rows whose page was opened in a real browser and showed both codes (`via: page`) and `candidate` otherwise, an audience guard on QUT's banner, and a browser-first read.
- Teach the generator `--active` (active-course filter) and `--verified` (pages opened) options, and conflict resolution by register name.
- Add tests, docs, the rights entry text and the CHANGELOG. No structure note: QUT has nothing as distinct as Melbourne's arrangement that this change needed (its course codes are two letters and two digits and double degrees are separate courses).

Data source and licence: QUT's own 2027 International Study Guide (supplied by Iven, read 6 Dec 2026) and its public active courses list; only course codes, CRICOS codes, names and link inputs are kept. Recorded under the `course-link-index` rights entry (still `cleared_pending_legal_view`, Iven's decision of 6 Dec 2026). Refresh: yearly, with the next guide. Hosts affected: Claude, ChatGPT and Gemini (tool result text).

Out of scope: other universities; reading any course fact; QUT College courses (a different provider).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `course-link-bridge`: adds the QUT rule and the active-list cross-check.

## Impact

Code: `src/courselinks/rules.ts`, `scripts/course-links/`, tests. Data: `data/course-links/qut.yaml`. Docs and records: `docs/course-links.md`, `docs/data-rights.md`, `src/core/rights.json`, `docs/course-gaps.md`, `CHANGELOG.md`.
