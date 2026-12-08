## Context

Handbook pages (`handbook.latrobe.edu.au/courses/2027/<code>`, case-insensitive) hold `cricos_code` in the page data and the title "<Course> - <Campus> (<code>)"; the handbook sitemap lists 675 course codes for 2027. The marketing page `www.latrobe.edu.au/courses/<slug>` is a client app: opening `#/overview?studentType=int&year=2027` adds `&location=BU` (Melbourne campus), shows "Course information for international students" and prints "CRICOS code 113570D"; the choice is kept in the browser (localStorage `studentType`). Plain fetches of `www.latrobe.edu.au` get a bot check. The fragment is not sent to the server, so only a browser sees the view.

## Decisions

1. **Pair from the handbook page.** Read every handbook course page for 2027 (675 requests at 5 seconds or more, in the background) and keep a row when `cricos_code` is set and is a live La Trobe course in `intl_courses`. One CRICOS code on several campus codes keeps the Melbourne (Bundoora) code.
2. **Marketing slug only where verified.** For Melbourne-campus rows the marketing slug (from the course name) is fetched once (5 seconds apart) and kept as `path` only if the page title matches the name; the rendered international view and CRICOS code are checked on a sample in a browser.
3. **Link choice.** The marketing page is the better course link (it has the domestic or international entry requirements); the handbook page is the fallback and the code check.
4. **Campus.** The default location is Melbourne; the note says other campuses can carry other CRICOS codes and the code on the page must be compared.
5. **No structure note.** Nothing at La Trobe is as distinct as the Melbourne arrangement.

## Risks

- A marketing page can show a different CRICOS code for another campus than the handbook code read: the verify tokens and the note cover it.
- The fragment is lost if a host opens only the path: the link always carries it and the guard checks the text.
