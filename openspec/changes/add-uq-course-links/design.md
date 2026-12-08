## Context

UQ's sitemap (`/sitemap.xml`, four pages) lists 349 program pages `/study-options/programs/<slug>-<code>`. The HTML of each holds `<dd data-cricos-codes>` and "Program Code". The server returns the same page shell for `?studentType=international` and `?studentType=domestic` (the text reads "I'm a domestic student" in both; the parameter only sets a `studentType` value in the page data), so the international content appears after the page's script runs; the choice is kept in the browser and stayed on a later program page. Plain fetches are not blocked.

## Decisions

1. **Plain HTTP script over the sitemap**, 3.2 seconds apart, resumable, results on disk; stop on a bot check.
2. **Rows from pages that printed a CRICOS code**, checked against `intl_courses`; one CRICOS code on two pages keeps the page whose title equals the register name.
3. **Browser-first for the view**, not for blocking: `readWith: browser` with a reason that says so.
4. **Campuses.** The program details list the campuses; one CRICOS code covers the program, as read from the pages.
5. **No structure note.**

## Risks

- A host using plain fetch reads the domestic view: the link says so and the guard checks the indicator.
