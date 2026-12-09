## Context

RMIT's sitemap lists program pages at `/study-with-us/levels-of-study/<level>/<type>/<name>-<plan code>`. The HTML of a page holds both the domestic text (ATAR entry score, Commonwealth Supported Places) and the international text (entry score "See admissions", AU$ fees, academic and English requirements); a script shows one according to the cookie `domesticOrInternational` (default domestic), which the page's "Student type:" radio control sets for 90 days. Plain fetches are not blocked and return the same HTML with or without the cookie. The plan table prints "CRICOS <code>" per plan.

## Decisions

1. Plain HTTP scan over the sitemap, 3.2 seconds apart, never touching the disallowed paths.
2. Rows from pages that printed a CRICOS code and are live RMIT courses in `intl_courses`; one CRICOS code on two pages keeps the page whose title equals the register name.
3. `readWith: browser` because the HTML mixes the two views, not because RMIT blocks fetches.
4. The guard names the control and the text each view shows; the note says how to select the view and to report it.
5. No structure note.

## Risks

- A host reading the raw HTML would quote both views: the text forbids it.
- A page lists several plans: the note says to use the plan line with the course's CRICOS code.
