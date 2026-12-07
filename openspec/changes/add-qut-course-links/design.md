## Context

The 2027 International Study Guide (90 pages, supplied by Iven) prints the pair in three places: the course table ("Bachelor of Business Yes BS05 003491G GP 3 years ..."), the entry-requirement tables ("Bachelor of Business BS05 003491G ...") and per-course boxes ("CRICOS 113183D / Course code AB05"): 120 distinct pairs. QUT's active courses list (263 courses, each with a course code, title and CRICOS status Approved, Not Required or Pending, read in a real browser) is the cross-check. QUT's course pages are `/courses/<name slug>` (brackets and dashes become hyphens, (Honours) becomes honours; tested on six pages), and their data holds the course code and the CRICOS code; the international view prints the CRICOS code. The view is set by `?international` or `?domestic`; the choice stayed in force for later QUT pages in the same browser. Plain fetches of QUT get a bot check, so pages are read in a browser.

## Goals / Non-Goals

**Goals:** link the QUT courses the guide pairs, labelled by how far the page was checked; say which banner proves the view.
**Non-Goals:** QUT College; other universities; any course fact.

## Decisions

1. **Parse the three guide shapes, trust a printed name only if it starts like a degree title** (wrapped names leave a tail or a "Majors:" line); otherwise the register name stands.
2. **Cross-check against the active list by course code**, drop what is not listed (and the QUT College programs, whose CRICOS codes belong to another provider).
3. **Conflicts by name.** One CRICOS code with two course codes (BS05 and BV99; LW38 and LW39) keeps the code whose printed name equals the register name.
4. **Page verification.** Every row's slug page is opened once in a real browser (3.3 s apart); the row is `via: page` only if the page is 200 and its source holds both the course code and the CRICOS code; failures are left out of the index so they keep the provider link.
5. **Rule.** URL from the name slug plus the view parameter; precision from `via`; guard on QUT's banner text; `readWith: browser`.

## Risks / Trade-offs

- QUT can rename a page; `checkedOn` and the yearly rebuild cover it.
- The view is kept by the browser, so a host that opens a link without the parameter may get the other view: the parameter is always on the link and the banner is checked.
- The cross-check list has no CRICOS codes, only a status, so it confirms course codes and titles, not pairs.
