# Course link experiments E1 to E4 (4 Dec 2026)

Probe scripts: `scripts/course-probe/`. Run from WSL (Node 24) against the local `askrighto_dev` database (read-only transactions) and the live sites of 10 universities. No course facts (entry scores, fees, prerequisites) are stored in the repo. Raw page text stayed in a scratchpad outside the repo.

Conduct: plain `fetch` with a self-identifying user agent and headless Playwright (Chromium 1243, default headless user agent, no stealth). At least 1.5 s between requests to a host, 10.5 s for UNSW (its robots.txt says `Crawl-delay: 10`). Roughly 5 to 8 requests per site. A bot check was recorded and abandoned, never solved or evaded.

One disclosure: to find RMIT's site-search template I typed a query into RMIT's own search box once. It went to `/search?searchtype=rmit-courses&q=nursing`, which RMIT's robots.txt disallows (`Disallow: /search?*`). It was a single request and I did not repeat it. RMIT's search template must be treated as off limits.

## Scorecard

| Criterion | Result | Verdict |
|---|---|---|
| E3: site-search URL template works for 10 of 10 | 3 usable (Sydney, UTS, UQ). RMIT's is disallowed by robots.txt. UNSW has no usable box (unverified). The 5 Cloudflare unis could not be tested | **FAIL** |
| E3: sitemap or URL pattern matches 90% or more of CRICOS courses for at least 5 of 10 | 0 of 5 measured (44% to 68%). The other 5 have no readable sitemap | **FAIL** |
| E4: mode rule documented for 10 of 10 | Solid for 2 (RMIT, UQ). Partial for 2 (UTS, Sydney: UI toggle, no URL rule found). Unverified for 6 (UNSW and the 5 blocked) | **FAIL** |
| E2: real browser reads 8 of 10 | Not run (later). Headless reads 5 of 10; 5 are blocked | Headless 5/10. Real browser pending |

Headline: 5 of 10 (Monash, Melbourne, Deakin, La Trobe, QUT) serve a Cloudflare challenge ("Just a moment", Turnstile or captcha widget) to plain fetch **and** headless Chromium, on robots.txt, the finder page and a course page. Nothing about their URLs, sitemaps, entry text or modes could be verified without a real browser.

## E1: link audit (no web)

Source: `intl_providers.website` joined to `intl_courses`, `expired = false`. 22,640 courses and 1,139 providers.

An important structural point: `website` is one value per provider, so a link can never be course-specific. None are.

| Link class | Courses | Share | Providers |
|---|---|---|---|
| Home page (empty or `/` path) | 16,656 | 73.6% | 577 |
| Generic page (path, no course name or code) | 1,246 | 5.5% | 13 |
| Course-specific | 0 | 0.0% | 0 |
| No link stored | 4,738 | 20.9% | 549 |

The 13 generic ones are mostly `/international` pages (Swinburne, La Trobe, UTas, TAFE NSW, VU and others).

Domestic YAML (`data/courses/*/*.yaml`, 29 files): 20 home page only, 9 with a finder page (ACU, Deakin, Federation, La Trobe, Monash, RMIT, Swinburne, Melbourne, VU). This matches what was known. None are course-specific.

Top 40 providers by course count. They hold 50.8% of courses, and the top 10 hold 22.5%. 35 of the 40 are home pages, 1 has no link (Adelaide University) and 4 are generic (Swinburne, La Trobe, UTas, TAFE NSW; each `/international`).

| Rank | Provider | Code | Courses | Cumulative | Link class |
|---|---|---|---|---|---|
| 1 | The University of Sydney | 00026A | 632 | 2.8% | home |
| 2 | The University of New South Wales (UNSW) | 00098G | 631 | 5.6% | home |
| 3 | Monash University (Monash) | 00008C | 573 | 8.1% | home |
| 4 | University of Technology Sydney (UTS) | 00099F | 524 | 10.4% | home |
| 5 | Royal Melbourne Institute of Technology | 00122A | 502 | 12.6% | home |
| 6 | Adelaide University | 04249J | 493 | 14.8% | none |
| 7 | Flinders University | 00114A | 471 | 16.9% | home |
| 8 | The University of Newcastle (UoN) | 00109J | 428 | 18.8% | home |
| 9 | The University of Melbourne (UniMelb) | 00116K | 428 | 20.7% | home |
| 10 | Australian National University | 00120C | 410 | 22.5% | home |
| 11 | Swinburne University of Technology | 00111D | 397 | 24.2% | generic |
| 12 | The University of Queensland | 00025B | 376 | 25.9% | home |
| 13 | Curtin University | 00301J | 364 | 27.5% | home |
| 14 | University of Wollongong (UoW) | 00102E | 359 | 29.1% | home |
| 15 | The University of Western Australia (UWA) | 00126G | 314 | 30.5% | home |
| 16 | Western Sydney University | 00917K | 298 | 31.8% | home |
| 17 | Macquarie University (Macquarie) | 00002J | 290 | 33.1% | home |
| 18 | Queensland University of Technology (QUT) | 00213J | 277 | 34.3% | home |
| 19 | Griffith University | 00233E | 272 | 35.5% | home |
| 20 | Murdoch University (Murdoch) | 00125J | 264 | 36.7% | home |
| 21 | Deakin University (Deakin) | 00113B | 244 | 37.8% | home |
| 22 | La Trobe University (La Trobe) | 00115M | 244 | 38.8% | generic |
| 23 | Victoria University | 00124K | 237 | 39.9% | home |
| 24 | University of Tasmania (UTas) | 00586B | 213 | 40.8% | generic |
| 25 | University of Canberra | 00212K | 176 | 41.6% | home |
| 26 | Bond University | 00017B | 172 | 42.4% | home |
| 27 | Torrens University Australia Limited | 03389E | 171 | 43.1% | home |
| 28 | Edith Cowan University | 00279B | 169 | 43.9% | home |
| 29 | Charles Darwin University (CDU) | 00300K | 168 | 44.6% | home |
| 30 | Federation University Australia | 00103D | 164 | 45.3% | home |
| 31 | Australian Catholic University Limited | 00004G | 143 | 46.0% | home |
| 32 | Southern Cross University (SCU) | 01241G | 143 | 46.6% | home |
| 33 | University of the Sunshine Coast | 01595D | 141 | 47.2% | home |
| 34 | Australian College of the Arts Pty Ltd | 03392K | 133 | 47.8% | home |
| 35 | The University of Notre Dame Australia | 01032F | 127 | 48.4% | home |
| 36 | University of New England | 00003G | 123 | 48.9% | home |
| 37 | James Cook University | 00117J | 122 | 49.4% | home |
| 38 | Technical and Further Education Commission | 00591E | 104 | 49.9% | generic |
| 39 | Department of Training and Workforce Development | 00020G | 102 | 50.3% | home |
| 40 | Central Queensland University | 00219C | 96 | 50.8% | home |

Note: the international `website` for Monash is `monash.edu.au`, but the domestic site and course pages are on `www.monash.edu`.

## E2: access (finder page and one course page per uni)

"Plain" is a normal HTTP GET. "Headless" is Playwright Chromium. "Entry text" means entry requirement text visible after rendering. Course pages chosen: Bachelor of Nursing (or the nearest), with a second page (IT or Engineering) at 4 unis.

| Uni | Finder (plain / headless) | Course page (plain / headless) | Bot check | JS-rendered? | Entry text visible |
|---|---|---|---|---|---|
| Monash | 403 / 403 | 403 / 403 | Cloudflare challenge + captcha widget | Unknown | Unverified |
| Melbourne | 403 / 403 | 403 / 403 | Cloudflare challenge + captcha widget | Unknown | Unverified |
| RMIT | 200 / 200 | 200 / 200 (nursing, IT) | None | No, server-rendered | Yes (ATAR line, prerequisites, English requirements) |
| Deakin | 403 / 403 | 403 / 403 | Cloudflare challenge + captcha widget | Unknown | Unverified |
| La Trobe | 403 / 403 | 403 / 403 | Cloudflare challenge + captcha widget | Unknown | Unverified |
| UNSW | 200 / 200 | 200 / 200 (Engineering Hons) | None | Mostly server-rendered | Entry requirements heading present; the figures were not read (unverified) |
| Sydney | 200 / 200 (redirects to `/courses/search.html`) | 200 / 200 (nursing, engineering) | None | **Yes**: plain page is about 900 characters, headless about 4,500 to 4,900 | Yes (selection rank and ATAR line) |
| UTS | 200 / 200 on `/courses` (`/for-students/find-a-course` is a 404) | 200 / 200 (nursing, IT) | Cloudflare edge only, no challenge | No | Yes (selection rank, assumed knowledge) |
| UQ | 200 / 200 | 200 / 200 (nursing, IT) | None | No | Yes (entry score and ATAR/rank) |
| QUT | 403 / 403 | 403 / 403 | Cloudflare challenge + captcha widget | Unknown | Unverified |

Headless reads: 5 of 10 (RMIT, UNSW, Sydney, UTS, UQ). Blocked for headless: Monash, Melbourne, Deakin, La Trobe, QUT. Real-browser runs are for later.

Course pages used: the blocked unis' course URLs came from web search (Monash `nursing-m2006`, `information-technology-c2000`; Deakin `/course/bachelor-nursing`; La Trobe and QUT patterns `/courses/bachelor-of-nursing`). They were never read. The challenge page would be served whatever the path is, so those URLs are unverified.

Course choices: Melbourne has no Bachelor of Nursing (the CRICOS list shows Bachelor of Engineering only), and UNSW has no nursing in CRICOS. For those I tested the nearest page instead (Master of Nursing Science, Bachelor of Engineering (Honours)).

## E3: URL discovery

### robots.txt and sitemaps

| Uni | robots.txt | Sitemap | Notes |
|---|---|---|---|
| Monash, Melbourne, Deakin, La Trobe, QUT | 403 Cloudflare challenge | Not reachable | robots.txt unreadable, so permission is unverified |
| RMIT | 200, `Disallow: /search?*`, `/archived/programs/` | `/sitemap.xml`, 10,633 URLs | 461 course-like URLs |
| UNSW | 200, `Crawl-delay: 10`, `Disallow: /search/` | per-section sitemaps (undergraduate, postgraduate) | 499 course-like URLs |
| Sydney | 200, `Disallow: /search/` | index, with `/courses/sitemap.xml` | 492 course-like URLs |
| UTS | 200, almost no disallows | `/sitemap.xml`, 15,934 URLs | 402 course-like URLs |
| UQ | 200, `Disallow: /search/` | index with 4 pages | 349 program pages plus majors |

### Predictable course URL patterns (from sitemaps, and confirmed by loading one page each)

| Uni | Pattern | Predictable from the course name? |
|---|---|---|
| RMIT | `/study-with-us/levels-of-study/undergraduate-study/bachelor-degrees/<name>-<planCode>` (for example `...-bp032`) | No, the plan code is needed |
| UNSW | `/study/undergraduate/<name>` and `/study/postgraduate/<name>` | Mostly (slug from the name) |
| Sydney | `/courses/courses/uc/<name>.html` (undergraduate) and `/pc/` (postgraduate), with a trailing digit when names collide | Mostly |
| UTS | `/courses/<name>` | Yes |
| UQ | `/study-options/programs/<name-without-of>-<4-digit code>` | No, the code is needed |
| Monash | `/study/courses/find-a-course/<name>-<code>` (from search, unverified) | No |
| Deakin | `/course/<name>` (from search, unverified) | Probably |
| La Trobe, QUT | `/courses/<name>` (from search, unverified) | Probably |
| Melbourne | `/find/courses/<level>/<name>/` (from search, unverified) | Probably |

### Site-search URL templates (typed "nursing" into each finder once)

| Uni | Template | Result |
|---|---|---|
| Sydney | `https://www.sydney.edu.au/courses/search.html#q=nursing` | Works in a browser, but it is a URL fragment, so a plain fetch cannot use it |
| UTS | `https://www.uts.edu.au/courses?term=nursing&group=Courses&filters=StudentType_Domestic%20students&...` | Works; the domestic filter is in the URL |
| UQ | `https://study.uq.edu.au/study-options/programs?search=nursing&studentType=domestic&type=program&year=2027` | Works; the mode is in the URL |
| RMIT | `https://www.rmit.edu.au/search?searchtype=rmit-courses&q=nursing` | **Disallowed by robots.txt**; returned no nursing course links in my one request |
| UNSW | none found | No search box found on the finder (unverified) |
| Monash, Melbourne, Deakin, La Trobe, QUT | n/a | Blocked, unverified |

### Matching CRICOS course names to course URLs

The two named courses per uni (Nursing, plus IT or Engineering):

| Uni | Nursing match | IT or Engineering match |
|---|---|---|
| RMIT | Yes (`bachelor-of-nursing-bp032`) | Yes (`bachelor-of-information-technology-bp162`) |
| UNSW | n/a (no nursing in CRICOS) | Yes (`bachelor-of-engineering-honours`) |
| Sydney | Yes (`bachelor-of-nursing-advanced-studies0.html`) | Engineering Honours (Software) yes; no IT page found |
| UTS | Yes (`bachelor-of-nursing`) | Yes (`bachelor-of-information-technology`) |
| UQ | Yes (`bachelor-nursing-2241`) | Yes (`bachelor-information-technology-2570`) |
| Monash, Deakin, La Trobe, QUT, Melbourne | URLs from search results, page never read | same |

Whether the CRICOS **course code** shows on the course page (visible text):

| Uni | Course code on page | Provider code on page |
|---|---|---|
| RMIT | Yes (nursing and IT) | Yes |
| UNSW | Yes | Yes |
| UTS | Yes | Yes |
| Sydney | No | Yes |
| UQ | No | Yes |
| Others | Unverified | Unverified |

### Sitemap match share (CRICOS rows, higher education, not expired, excluding doctoral and research)

Normalised-name match (lowercase, drop punctuation and "of", "and", "in", "the", strip the trailing plan codes), tried with and without bracketed text.

| Uni | Course-like sitemap URLs | CRICOS rows | Rows matched | Bachelor level | Masters coursework | Meets 90%? |
|---|---|---|---|---|---|---|
| RMIT | 461 | 391 | 61.1% | 65% of 137 | 91% of 88 | No |
| UTS | 402 | 464 | 63.6% | 63% of 170 | 87% of 112 | No |
| UNSW | 499 | 450 | 44.0% | 20% of 147 | 56% of 133 | No |
| Sydney | 492 | 563 | 56.5% | 51% of 121 | 56% of 195 | No |
| UQ | 349 | 357 | 68.1% | 34% of 102 | 89% of 107 | No |

Matching is name based, so the real match rate depends on the rules. The unmatched rows are mostly double degrees ("A/B" and "A and B" naming), names that differ in brackets or hyphens, honours naming, and some courses absent from sitemaps. A better matcher (fuzzy, level aware, CRICOS code lookup) might lift these figures, but 90% by name alone is not reached here.

## E4: domestic and international modes

| Uni | Switch type | URL rule | Sticky? | Default location based? | Text that differs |
|---|---|---|---|---|---|
| RMIT | Site cookie `domesticOrInternational` plus a "Student type" control | Cookie only (set to `international` as the site's own toggle would; the URL stays the same) | Cookie, so yes | Cookie was `domestic` while the geo cookie read AU/VIC. A location link is plausible but unverified | Domestic: entry score line, VCE prerequisites, English requirement; International: fees line, academic requirements, English requirement, entry score calculator, link to an international ATAR finder |
| UQ | UI toggle ("Change to international") that stores `studentType` in localStorage | `?studentType=international` on the program page flips the indicator to "I'm an international student" (also works on the search page) | Yes (localStorage carried to a second program page) | Unverified | Domestic: entry score threshold and rank block; International: entry-by-qualification selector (year, semester, country of qualification) |
| UTS | UI toggle (Domestic Student / International Student buttons) | No URL rule found (search page has `filters=StudentType_...`) | Unverified (second page showed the domestic indicator, so not demonstrably sticky) | Unverified | Not captured |
| Sydney | "Showing information for: Domestic students, 2027 entry **Change**" control | Not found; the Change click did not alter the URL | Unverified | Unverified | Not captured |
| UNSW | International link goes to a separate section | Not tested (unverified) | n/a | n/a | n/a |
| Monash | `?international=true` was to be tested first | Not testable: Cloudflare challenge | n/a | n/a | n/a |
| Melbourne, Deakin, La Trobe, QUT | n/a | Blocked | n/a | n/a | n/a |

## What this means

1. Links we can store today are weak: 79% of courses link to a home page or nothing, and none to a course. Fixing that is a per-uni job, since patterns differ.
2. Half the sample cannot be read by anything but a real browser, and a real browser only works if the user's own assistant does the reading (see rule 1 in AGENTS.md). Server-side verification of those 5 is not possible.
3. Sitemap matching by name tops out at about 68% on the open sites, so a fallback to "search link with the course name" is needed.
4. Domestic and international text really does differ, and the mode is sometimes in the URL (UQ), sometimes a cookie (RMIT) and sometimes only a UI control. Any link we hand over should say which mode it assumed.

## Not done or unverified

- The 5 Cloudflare unis were not read at all; their URLs and patterns come from web search results only.
- UNSW: no search template, no mode test, entry figures not read.
- UTS and Sydney: mode rules not found.
- Real-browser (non-headless) runs, as planned for later.
- Whether the default mode follows the visitor's location.
- The sitemap match used name matching only, not CRICOS codes.
