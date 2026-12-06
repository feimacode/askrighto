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

## Real-browser pass and Monash code bridge

Run later the same day (4 Dec 2026). Browser used: **Claude's built-in browser pane** (a full Chromium with JavaScript, not headless Playwright). It was not challenged by any of the five sites that blocked headless, and no bot check appeared, so none had to be abandoned. A few pages per site, no repeated loads. No course facts are stored here; the figures on the pages are not copied.

### Monash: course code to CRICOS code to URLs

The Monash 2027 International Undergraduate Course Guide (supplied by Iven) prints "COURSE CODE: x CRICOS CODE: y" next to each course title. The probe script `scripts/course-probe/monash-pairs.mjs` parses those pairs from the guide's extracted text (kept outside the repo) and checks them read-only against `askrighto_dev.intl_courses`.

| Check | Result |
|---|---|
| Pairs parsed | 55 (56 lines contain "COURSE CODE", one is a table heading) |
| One-to-one | 55 distinct course codes and 55 distinct CRICOS codes, no duplicates |
| CRICOS code found in `askrighto_dev` | 55 of 55, all under provider `00008C`, none expired |
| Guide title equals the database course name (normalised, prefix allowed) | 55 of 55 |

Four pairs were also checked on the live handbook page (the page shows the course code in its heading and the CRICOS code in its details block):

| Course code | CRICOS (guide and DB) | Handbook page heading | CRICOS shown on handbook page | DB name |
|---|---|---|---|---|
| M2006 | 075119J | Bachelor of Nursing | 075119J (full) | Bachelor of Nursing |
| C2000 | 085120M | Bachelor of Information Technology | 085120 (last letter cut off by my regex, unchecked) | Bachelor of Information Technology |
| M2012 | 094997E | Bachelor of Public Health | 094997 (last letter unchecked) | Bachelor of Public Health |
| M3007 | 089708F | Bachelor of Nursing and Bachelor of Midwifery (Honours) | 089708 (last letter unchecked) | Bachelor of Nursing and Bachelor of Midwifery (Honours) |

So the bridge holds on the sample: code to CRICOS to name agree between the guide, the DB and the live handbook (7 of 7 characters confirmed for M2006, 6 of 7 for the other three).

**URL patterns (all loaded in the real browser):**

| Page | Pattern | Verified |
|---|---|---|
| Handbook | `https://handbook.monash.edu/2027/courses/<COURSE CODE>` (for example `M2006`) | Loads for M2006, C2000, M2012, M3007. Content fills in after scrolling (lazy). Year 2027 is live; 2026 was not needed |
| Find-a-course (canonical) | `https://www.monash.edu/study/courses/find-a-course/<name>-<code lower case>` (for example `nursing-m2006`) | Yes |
| Find-a-course (from the code alone) | `https://www.monash.edu/study/courses/find-a-course/<code lower case>` | **Redirects to the canonical page**: m2006 to `nursing-m2006`, m3007 to `nursing-and-midwifery-m3007`, a2000 to `arts-a2000`, f2001 to `architectural-design-f2001`. An unknown code (`z9999`) returns a 404. Also confirmed on `b2017` (to `business-and-information-technology-b2017`, a composed key whose name part is not the course title) and `c2000` (to `information-technology-c2000`). 6 of 6 valid codes redirected. Not checked: whether the redirect is a server 301 or done by the page script |
| Handbook to find-a-course | The handbook only links to the generic `/find-a-course` list, not the course | Yes |
| CRICOS course code on the page | On the **handbook** page ("CRICOS code:"). **Not** on the find-a-course page (provider number only) | Yes |

Consequence: from one CRICOS code we can build both links without a sitemap, if we hold the course code (the one-to-one table above). Source of the mapping: the guide, which is Monash's own publication; whether we may store it needs a licence view (rule 2 of AGENTS.md). Coverage: 55 courses, undergraduate international only.

**Mode on Monash find-a-course:**

| Item | Finding |
|---|---|
| Default | Domestic ("Domestic student" in the header, "Entry Requirements (Domestic students)") |
| `?international=true` | Works. Header changes to "International student" and the heading to "Entry Requirements (International students)" |
| Text that differs | Domestic: a table of selection ranks by pathway. International: sections for secondary education, predicted results, post-secondary and higher education, English tests, language of instruction, English and maths subject notes |
| Sticky? | **No.** After loading with the parameter, a second course page loaded without it showed Domestic again. The cookie `monash_site__type` changed to 1 and localStorage `student_type` was set to "international", yet the page rendered domestic. So the parameter has to be on every link |
| Location based default? | Unverified |

### The remaining blocked unis (one course page each, real browser)

| Uni | Access | URL pattern verified | CRICOS shown | Mode switch |
|---|---|---|---|---|
| Melbourne | Loads, no challenge. Master of Nursing Science page, since there is no bachelor nursing | `/find/courses/graduate/master-of-nursing-science/` (uses its own code `MC-NURSC`) | Provider number only | UI control "Showing information for: Domestic students / International students". No URL rule found. Stickiness unverified |
| Deakin | Loads, no challenge | `/course/bachelor-nursing` (domestic). **International is a separate page**: `/course/bachelor-nursing-international`, reached by the page's "International" control | Provider code only | Separate path `<slug>-international`. The domestic page also carries a "Domestic or International" control |
| La Trobe | Loads, no challenge | `/courses/bachelor-of-nursing` (and `bachelor-of-information-technology`), which redirects to `#/overview?location=BU&studentType=dom&year=2027` | Provider number only | **URL fragment** `studentType=dom` or `studentType=int` (with `location` and `year`). `studentType=int` showed "Course information for international students" and no ATAR text. **Sticky**: the second course page opened straight into `studentType=int` |
| QUT | Loads, no challenge | `/courses/bachelor-of-nursing` | Provider number only | **Query** `?international` or `?domestic` (links on the page use exactly these). `?international` showed a banner "showing you information for international students" and no ATAR figures. The second page also lacked ATAR text, which suggests it stays on, but I did not see its banner (partly verified) |

### UNSW search and mode (real browser)

| Item | Finding |
|---|---|
| CRICOS course code on the course page | Yes: "CRICOS Code 056835E" on Bachelor of Engineering (Honours); matches `askrighto_dev` (same name, provider `00098G`) |
| Mode | A UI "International" control on the course page. Clicking it changed the page content and set localStorage `student-residency`; the URL stays the same. So it is stored per browser, not in the URL |
| Search | The "View all degrees" link is `/study/find-a-degree-or-course/degree-search-results?studentType=Domestic&undergraduate=false&...&sort=metadegreeName`, so the results page carries a `studentType` parameter. The keyword parameter name was not found, so a search-by-name template is **unverified** |

### Updated scorecard

| Criterion | Result after the real-browser pass |
|---|---|
| E2: real browser reads 8 of 10 | **10 of 10 loaded** with no challenge (Monash, Melbourne, Deakin, La Trobe, QUT, plus the five that already worked). This covers one course page each; entry text was visible on all those I read |
| E4: mode rule documented 10 of 10 | RMIT (cookie), UQ (`?studentType=`), Monash (`?international=true`, not sticky), La Trobe (fragment `studentType`, sticky), QUT (`?international`), Deakin (separate path), UNSW (UI plus localStorage, no URL rule), UTS, Sydney and Melbourne (UI controls, no URL rule found). So **6 of 10 have a URL or path rule**, 4 only a UI control |
| E3: template works 10 of 10 | Not changed by this pass for search. For course URLs: Monash is derivable from the course code alone |

### Implications for the course-link ladder

1. For Monash, a stored course code per CRICOS code gives a correct handbook link and a find-a-course link (with `?international=true` for international students). That is the best link we can hand over for any uni, but it needs the mapping table and the licence question answered first.
2. The same trick may work elsewhere (RMIT and UQ already carry the code in the URL; UNSW, UTS and Monash print the CRICOS code on the course page, so a search by CRICOS code could find the page). Not tested.
3. A link must name the mode: Monash needs `?international=true` on each link, QUT `?international`, La Trobe `#/overview?...studentType=int`, UQ `?studentType=international`, Deakin a different slug.

### Not verified in this pass

- Last letter of three handbook CRICOS codes (my regex dropped it).
- Monash 2026 handbook year and whether older years redirect.
- Whether Monash, Melbourne, Deakin, La Trobe and QUT would serve a challenge to a non-browser client later (the real browser was never challenged).
- Whether the course code to CRICOS mapping holds for postgraduate courses, and for Monash courses outside this undergraduate guide.
- UNSW keyword search parameter, Melbourne, UTS and Sydney mode URL rules, location-based defaults, QUT stickiness.
- robots.txt for the five previously blocked unis was not re-read in this pass.

## Monash find-a-course redirect check

Run 4 Dec 2026 in Claude's built-in browser. For each of the 55 guide course codes plus B2017 (Iven's example, not in the guide), one same-origin request from a monash.edu page to `https://www.monash.edu/study/courses/find-a-course/<code lowercase>`, following redirects, at least 3.2 s apart (about 4 s in practice). Script: the in-page loop is described here; the join and table are `scripts/course-probe/monash-redirect-table.mjs`. No bot check or challenge appeared, and all 56 responses were HTTP 200 after a **server-side redirect** (the browser's fetch reported `redirected: true`). Each canonical URL ends in `-<code>`. Page titles are shown trimmed; the name check compares the words in the slug with the words in the `intl_courses` name for the paired CRICOS code (read-only), ignoring bachelor, of, and, honours, advanced.

**Totals: 56 codes, 56 ok, 0 fail.** 55 of the 56 are pairs in the guide; B2017 is not in the guide and was checked against the handbook page and the database separately.

The slug name part is not the course title: for example M3007 is `nursing-and-midwifery-m3007` for the double degree, F2001 is `architectural-design-f2001` and B2017 is `business-and-information-technology-b2017`. So the canonical URL cannot be built from the CRICOS name, only reached through the bare code.

Handbook re-check (full 7 characters, real browser, after scrolling): M2012 094997E, M3007 089708F, C2000 085120M, B2017 085441E. All match the guide and the database.

| Course code | CRICOS | Canonical URL slug | Matches `-<code>` | Page title (trimmed) | DB name agrees | Result |
|---|---|---|---|---|---|---|
| B2017 | 085441E (from the handbook page; DB name "Bachelor of Business and Bachelor of Information Technology" agrees) | `business-and-information-technology-b2017` | yes | Bachelor of Business and Information Technology | yes (title omits the repeated "Bachelor of") | ok |
| F2001 | 059372G | `architectural-design-f2001` | yes | Bachelor of Architectural Design / Interest-Led and Studio-B | yes | ok |
| F6003 | 090745B | `architectural-design-and-architecture-f6003` | yes | Architectural Design and Architecture - F6003 - Study at Mon | yes | ok |
| F2021 | 120434J | `art-history-and-curating-f2021` | yes | Art History and Curating - F2021 - Study at Monash | yes | ok |
| F2010 | 085345E | `design-f2010` | yes | Bachelor of Design / No folio entrance requirement / Monash | yes | ok |
| F2003 | 075112E | `fine-art-f2003` | yes | Bachelor of Fine Art | yes | ok |
| A2000 | 075404D | `arts-a2000` | yes | Arts Bachelor Degree / Change starts at Monash | yes | ok |
| A2008 | 096756F | `criminology-a2008` | yes | Criminology Bachelor Degree / Change starts at Monash | yes | ok |
| A2001 | 083203B | `global-studies-a2001` | yes | Bachelor of Global Studies / Study at Monash University | yes | ok |
| A2020 | 114243M | `international-relations-a2020` | yes | International Relations Bachelor Degree / Study at Monash | yes | ok |
| A2002 | 093854F | `media-communication-a2002` | yes | Media Communication Bachelor Degree / Change starts at Monas | yes | ok |
| A2003 | 017113G | `music-a2003` | yes | Music Bachelor's Degree / Change starts at Monash | yes | ok |
| A2010 | 0100405 | `politics-philosophy-and-economics-a2010` | yes | Politics, Philosophy and Economics Bachelor Degree | yes | ok |
| B2029 | 097256G | `accounting-b2029` | yes | Bachelor of Accounting / Study at Monash University | yes | ok |
| B2033 | 097257F | `actuarial-science-b2033` | yes | Actuarial Science | yes | ok |
| B6060 | 113701J | `actuarial-science-and-actuarial-studies-b6060` | yes | Actuarial Science and Actuarial Studies - B6060 - Study at M | yes | ok |
| B2042 | 084684E | `banking-and-finance-b2042` | yes | Banking and Finance - B2042 - Study at Monash | yes | ok |
| B2000 | 056414D | `business-b2000` | yes | Bachelor of Business - Flexible Business Degree / Monash Uni | yes | ok |
| B2007 | 079046M | `business-administration-b2007` | yes | Bachelor of Business Administration / Study at Monash Univer | yes | ok |
| B2001 | 013382G | `commerce-b2001` | yes | Bachelor of Commerce / Study at Monash University | yes | ok |
| B2049 | 114241B | `digital-business-b2049` | yes | Digital Business - B2049 - Study at Monash | yes | ok |
| B2031 | 001447E | `economics-b2031` | yes | Economics - B2031 - Study at Monash | yes | ok |
| B2034 | 084687B | `finance-b2034` | yes | Finance | yes | ok |
| B2036 | 084685D | `marketing-b2036` | yes | Study a Marketing Degree / Monash University | yes | ok |
| D2003 | 115056F | `learning-design-and-technology-d2003` | yes | Learning Design and Technology - D2003 - Study at Monash | yes | ok |
| E3001 | 001722B | `engineering-e3001` | yes | Bachelor of Engineering / Study at Monash University | yes | ok |
| C2001 | 079336A | `computer-science-c2001` | yes | Bachelor of Computer Science Melbourne / AI, Data Science sp | yes | ok |
| C3001 | 085350G | `computer-science-advanced-c3001` | yes | Bachelor of Computer Science Advanced (Honours)/ Monash | yes | ok |
| C2013 | 121158E | `cybersecurity-c2013` | yes | Cybersecurity - C2013 - Study at Monash | yes | ok |
| C2000 | 085120M | `information-technology-c2000` | yes | Bachelor of IT / Study Information Technology at Monash Univ | yes | ok |
| C2012 | 121145K | `agentic-software-engineering-c2012` | yes | Agentic Software Engineering - C2012 - Study at Monash | yes | ok |
| C3003 | 121161K | `agentic-software-engineering-c3003` | yes | Agentic Software Engineering - C3003 - Study at Monash | yes | ok |
| C2005 | 120433K | `artificial-intelligence-c2005` | yes | Artificial Intelligence - C2005 - Study at Monash | yes | ok |
| C3002 | 121160M | `artificial-intelligence-advanced-c3002` | yes | Artificial Intelligence Advanced - C3002 - Study at Monash | yes | ok |
| L3001 | 080585G | `laws-l3001` | yes | Bachelor of Laws  with Honours - LLB Honours Degree / Monash | yes | ok |
| M2003 | 028805K | `biomedical-science-m2003` | yes | Bachelor of Biomedical Science | yes | ok |
| M2014 | 068365J | `health-sciences-m2014` | yes | Bachelor of Health Sciences / Honours Year Option / Monash | yes | ok |
| M6011 | 088889D | `medical-science-and-medicine-direct-entry-m6011` | yes | Bachelor of Medical Science and Doctor of Medicine (Direct e | yes | ok |
| M2006 | 075119J | `nursing-m2006` | yes | Bachelor of Nursing | yes | ok |
| M3007 | 089708F | `nursing-and-midwifery-m3007` | yes | Nursing and Midwifery | yes | ok |
| M2001 | 075117M | `nutrition-science-m2001` | yes | Nutrition Degree / Only UK AfN Accredited in AU / Monash Uni | yes | ok |
| M3001 | 082509C | `occupational-therapy-m3001` | yes | Bachelor of Occupational Therapy (Honours) - Monash Universi | yes | ok |
| M2011 | 094996F | `paramedicine-m2011` | yes | Bachelor of Paramedicine | yes | ok |
| M3002 | 064804A | `physiotherapy-m3002` | yes | Bachelor of Physiotherapy (Honours) - Study at Monash | yes | ok |
| M2018 | 108900M | `psychology-m2018` | yes | Psychology - M2018 - Study at Monash | yes | ok |
| M2012 | 094997E | `public-health-m2012` | yes | Bachelor of Public Health | yes | ok |
| M3006 | 080032G | `radiography-and-medical-imaging-m3006` | yes | Bachelor of Radiography and Medical Imaging (Honours) - Mona | yes | ok |
| M3008 | 117403J | `speech-pathology-m3008` | yes | Speech Pathology - M3008 - Study at Monash | yes | ok |
| P2001 | 058486E | `pharmaceutical-science-p2001` | yes | Bachelor of Pharmaceutical Science - Study at Monash | yes | ok |
| P3002 | 077237J | `pharmaceutical-science-advanced-p3002` | yes | Bachelor of Pharmaceutical Science Advanced (Honours) - Mona | yes | ok |
| P6007 | 120970G | `pharmacy-p6007` | yes | Pharmacy - P6007 - Study at Monash | yes | ok |
| S2010 | 099359F | `applied-data-science-s2010` | yes | Bachelor of Applied Data Science - Study at Monash | yes | ok |
| S3003 | 099360B | `applied-data-science-advanced-s3003` | yes | Bachelor of Applied Data Science Advanced (Honours) - Study  | yes | ok |
| S3001 | 083682D | `science-advanced-global-challenges-s3001` | yes | Bachelor of Science Advanced - Global Challenges (Honours) - | yes | ok |
| S3002 | 083681E | `science-advanced-research-s3002` | yes | Bachelor of Science Advanced - Research (Honours) - Monash | yes | ok |
| S2000 | 017092G | `science-s2000` | yes | Bachelor of Science - Study at Monash | yes | ok |

TOTAL 56 codes: 56 ok, 0 fail

Limits: the check covers undergraduate international courses from the 2027 guide only. Titles such as "Study at Monash" are marketing text and change. The result is a point in time (4 Dec 2026). Unverified: whether the redirect is a permanent (301) or temporary (302) status, since the browser hides it; whether it needs the browser's cookies (a plain fetch is challenged by Cloudflare, so it cannot be used to test that).

## Which other unis print the CRICOS course code (real browser, 5 Dec 2026)

This corrects the earlier E3 table ("CRICOS course code on page"), which looked only at visible text and at the first matches. Here the search covers the full page source of one nursing course per uni, for the CRICOS code held in `askrighto_dev`. One course per uni, so "yes" means the pattern exists, not that every course has it.

| Uni | Page checked | CRICOS course code present? | Where | Own course code in the URL |
|---|---|---|---|---|
| Monash | handbook `/2027/courses/M2006` | Yes | Handbook details block ("CRICOS code:"); not on find-a-course | Yes (`m2006`) |
| UNSW | `/study/undergraduate/<slug>` | Yes | Course page ("CRICOS Code 056835E") | No (slug only) |
| UTS | `/courses/bachelor-of-nursing` | Yes | Course page ("CRICOS: 019877B") | No (slug only) |
| RMIT | `.../bachelor-of-nursing-bp032` | Yes | Course-structure table, per campus plan | Yes (`bp032`) |
| UQ | `/study-options/programs/bachelor-nursing-2241` | **Yes** (the earlier "no" was wrong) | Page source ("CRICOS Code 050456J" next to "Program Code 2241") | Yes (`2241`) |
| QUT | `/courses/bachelor-of-nursing` | **Yes** (earlier "no" was wrong) | Page source, "CRICOS code" section | Not in the URL (slug) |
| Melbourne | `/find/courses/graduate/master-of-nursing-science/` | **Yes** (earlier "no" was wrong) | Page data ("CRICOS code" 061211F) | Not in the URL (slug) |
| Deakin | handbook `courses-search/course.php?course=H326` | **Yes** | Handbook "CRICOS code 018327G"; **not** on the marketing page `/course/bachelor-nursing` | Yes (`H326`) |
| La Trobe | handbook `/courses/2027/HB003` | **Yes**, label found; the code `113570D` is in the page source | Handbook; the marketing page was not checked | Yes (`HB003`) |
| Sydney | `.../bachelor-of-nursing-advanced-studies0.html` | **No** (only the provider number) on the one page checked | n/a | No (slug, with a digit suffix) |

So the CRICOS to URL bridge exists in the pages of 9 of 10 unis, but not as a published table like Monash's guide. To use it we would have to read each uni's course pages (sitemaps give 350 to 500 URLs per uni) and record CRICOS code to URL pairs. That is a crawl, so it needs a decision on volume, pace and licence before anyone runs it. For Sydney the code is not on the page and name matching is the only route.

Not verified: the other courses at each uni (one page each); Sydney beyond one page; La Trobe's marketing page; whether the code on the page is the one for the mode a visitor sees (domestic or international); and whether the handbook and marketing URLs can be reached from a CRICOS code without a crawl (only Monash's bare-code redirect was tested).

## Other universities: code bridge check

Run 5 Dec 2026 in Claude's built-in browser (real browser, same-origin requests from the university's own pages). About 3 courses per uni (4 to 6 requests), 3.2 s apart (10.5 s for UNSW, whose robots.txt asks for a crawl delay of 10). No bot check appeared. Nothing was downloaded, no guide PDF was opened, and no code pairs or course facts are stored in the repo. "CRICOS code shown" means the full 7-character code from `askrighto_dev.intl_courses` was found in the page source of the course page.

Question: can we go from a CRICOS course code to a checked course page, as with Monash (guide pairs the university course code with the CRICOS code, and the bare code redirects)?

**Short answer:** no other uni has what Monash has. None of the guides could be confirmed to print both codes (links found, content unread), and no bare-code redirect was found; two unis serve a page from a bare code (RMIT, La Trobe handbook). Eight of nine unis do print the CRICOS course code on a course page, so a bridge could be built from the pages themselves, but that is a crawl, and at Deakin the page that prints it is disallowed by robots.txt.

| Uni | Bridge source (guide, link and year; content not read) | URL rule from a course code or name | CRICOS code shown on page | 3-course test | Result | Notes |
|---|---|---|---|---|---|---|
| Melbourne | No code guide found. Course guides on the brochures page are general; Melbourne says the CRICOS code is in the Handbook | `/find/courses/{undergraduate\|graduate}/<name-slug>/` (level segment needed). Own code (`mc-nursc`) is not accepted bare: 404 | Yes, in page data | Master of Nursing Science, Bachelor of Science, Bachelor of Arts: 3 of 3 open and show the matching code | **Pass** (page level) | Slug derivable from the name plus the level. `/find/` is allowed by robots.txt (only `/search` and `/_nuxt` are disallowed) |
| RMIT | 2023 International Student Course Guide PDF (old); HE course list PDFs for 2024 and 2025 on a staff finance path. Unclear whether they carry CRICOS codes | `<level path>/<name-slug>-<plan code>`; **the plan code alone works**: `.../bachelor-degrees/bp032` returns the nursing page (200, no redirect). A bare `/bp032` is a 404 | Yes, in the course-structure data, per plan | Nursing (bp032), IT (bp162), IT Professional (bp349): 3 of 3 open; codes 114027H, 110803E, 110802F found. The other CRICOS code for the same names (023212J, 068389A) is not on those pages (different plan or campus) | **Pass** | Slug needs the plan code, so a name alone is not enough. One CRICOS code can map to several plans |
| Deakin | 2025 International UG and PG Course Guide PDFs (links found; content unread) | Marketing page `/course/<name-slug>` (no CRICOS on it). Handbook `courses-search/course.php?course=<code>` prints the CRICOS code, but **robots.txt disallows `/courses-search/` and `/current-students-courses/`** | Only on the disallowed handbook path | Handbook pages for H326 and S326 showed 018327G and 053993D, but they are on the disallowed path | **Fail** (not usable under robots.txt) | I loaded 2 handbook pages (H326, S326) before reading the handbook robots.txt. Stopped there. The only usable route is the guide, if it prints the codes (unverified) |
| La Trobe | No current course guide found (2024 version on issuu, College guides are for the college). Handbook is the source | Handbook `/courses/<year>/<course code>` (for example `HB003`); case-insensitive (`hb003` works). Marketing page `/courses/<name-slug>` | Yes, in the handbook page source | HB003, HB005, HBNUP: 3 of 3 open; codes 113570D, 113572B, 020935J match | **Pass** (page level) | We do not hold La Trobe course codes, so we would need a crawl of the handbook (handbook robots.txt allows everything). `www.latrobe.edu.au` robots.txt has `Crawl-delay: 5` and my in-page fetches ran at 3.2 s, so slightly too fast for about 3 requests |
| UNSW | 2027 International Student Guide (general, not a course list); 2023 International Undergraduate Student Guide PDF (older) | `/study/{undergraduate\|postgraduate}/<name-slug>`; program code (for example `3409`) bare: 404 | Yes ("CRICOS Code", with "Program code") | Bachelor of Arts, Engineering (Honours), Psychological Science: 3 of 3 open; 001916C, 056835E, 072206A match | **Pass** | Slug and level derivable from the name. The page prints program code and CRICOS together |
| Sydney | International Guide PDFs (2023, 2025 and a 2026-entry edition); the admission guide lists CRICOS-registered courses on pages 60 to 67 (per search summary; content unread) | `/courses/courses/{uc\|pc}/<name-slug>.html` (digit suffix when names collide) | **No**: only the provider number on the pages checked | Bachelor of Science and Nursing (Advanced Studies) open but without the code; Commerce fetch failed (unverified) | **Fail** on the code | Only name matching is available; the guide might carry the codes (unverified) |
| UTS | International UG Course Guide (2017, 2018, 2025 editions found); a separate "international undergraduate course summary table" PDF that lists course codes beside CRICOS codes (per search snippet; unread) | `/courses/<name-slug>`; bare course code (`c10122`): "course not found" | Yes ("CRICOS: 019877B") | Nursing, IT (Industry Focus), Laws: 3 of 3 open; 019877B, 040941A, 013614G found | **Pass** | Unknown slug gives a soft "course-not-found" page, so a 200 alone does not prove a course page. The IT name has 3 CRICOS codes but only one is on that page (the others are co-op or other variants) |
| UQ | International Undergraduate and Postgraduate Guide PDF (study.uq.edu.au; a 2026 edition was cited by search; unread) | `/study-options/programs/<name-slug>-<program code>`; the bare program code (`/programs/2241`): 404 | Yes ("Program Code 2241, CRICOS Code 050456J") | Nursing (2241), IT (2570), Science (2461): 3 of 3 open; 050456J, 001952K, 001961J match | **Pass** | Needs the program code in the URL. I found the Science code through UQ's search page. UQ program codes can change between years (search snippet; unverified) |
| QUT | 2027 International Quick Guide PDF (cms.qut.edu.au); per its description it lists course name, course code and CRICOS code. This is the most Monash-like candidate. Content unread | `/courses/<name-slug>` (for example `bachelor-of-nursing`); bare code `ns42`: 404 | Yes, in page source | Nursing, IT, Science: 3 of 3 open; 003501K, 012656E, 077696D match | **Pass** (page level) | Slug derivable from the name. Guide is the likely bridge if it prints both codes |

Totals: 7 of 9 unis pass the 3-course page test (Melbourne, RMIT, La Trobe, UNSW, UTS, UQ, QUT), 2 fail (Deakin on robots.txt, Sydney on the missing code). Bare-code serving: RMIT (`bp032` under the level path) and La Trobe handbook (course code is the URL key). Bare-code 404 or "not found": UQ, QUT, UNSW, UTS, Melbourne. Not tested: Deakin and Sydney.

Slug derivable from the course name: UTS, UNSW (plus level), QUT, Melbourne (plus level), Sydney (with a digit suffix); not derivable without a code: RMIT (plan code), UQ (program code), La Trobe (handbook code), Deakin (handbook code).

### What would still be needed

1. **Guides:** QUT's 2027 Quick Guide, UTS's summary table, Deakin's 2025 guides, RMIT's HE course lists and UQ's guide are the candidates to check for course code plus CRICOS pairs. I did not open them (opening a PDF means downloading it, which needs your yes).
2. **Otherwise a crawl:** read each uni's course pages to build CRICOS to URL pairs. Page counts: about 350 to 500 per uni from sitemaps. Needs a decision on volume, pace and licence first.
3. **Deakin:** do not use the handbook path under robots.txt; guides only.

### Conduct notes

- Deakin handbook: 2 page loads of a path that its robots.txt disallows, before I read the file. No more.
- La Trobe: `www.latrobe.edu.au` robots.txt crawl delay is 5 s; two in-page fetches ran about 3.2 s apart.
- No challenge pages appeared; none were bypassed.

### Not verified

- The content of every guide PDF (only titles, years and search snippets).
- Whether the CRICOS code on a page differs by domestic or international mode.
- Courses beyond the 3 per uni, Sydney's commerce page, Deakin bare codes, and RMIT or La Trobe behaviour for other levels.

## Guide PDFs and code pairs

Run 5 Dec 2026, after Iven agreed to downloads. Each guide was downloaded once with plain `curl` (self-identifying agent, 3 s apart, official university links only) to a scratch folder outside the repo, and its text extracted with `pypdf`. The parser is `scripts/course-probe/guide-pairs.mjs`; it prints counts only. **No PDF, no extracted text and no code pairs are stored in the repo.** A Cloudflare challenge was never solved or evaded: where `curl` was challenged I stopped.

Test per guide: does it print **both** the university course code and the CRICOS course code for each course (like Monash's "COURSE CODE: M2006 CRICOS CODE: 075119J")? Pairs are counted when a CRICOS code that exists in `intl_courses` for that provider sits on the same line as a course-code-shaped token. Names are compared on the same line (wrapped names lower the name figure, not the pair count).

| Uni | Guide file and year | Both codes? | Pairs parsed | CRICOS in `intl_courses` for that provider | Names agree | One-to-one | Live spot-check (3 pairs) |
|---|---|---|---|---|---|---|---|
| Monash | 2027 International Undergraduate Course Guide (supplied by Iven) | **Yes** | 55 | 55 of 55 | 55 of 55 | Yes | 4 handbook pages and 56 find-a-course redirects, all ok (see earlier sections) |
| UNSW | 2027 International Student Guide (`2027-INT-Guide.pdf`, 17 pages): a "Program, Program code, CRICOS code" table | **Yes** | 258 | 258 of 258 | 198 of 258 (the rest wrap onto a second line) | Yes | Arts 3409 / 001916C, Engineering (Hons) 3707 / 056835E, Psychological Science 3435 / 072206A: program code and CRICOS code both on the live page, 3 of 3. A bare program code is not a URL (404), so the bridge from the guide is code to name slug |
| UTS | 2027 International Undergraduate Course Summary Table (`utsi-listing-grid-...summary-table.pdf`, 7 pages) | **Yes, undergraduate only** | 52 distinct (62 rows; 10 are repeated rows of the same course) | 52 of 52 distinct (the earlier figure of 84% counted the 10 repeats as misses) | 26 of 52 on the same line (names are split under headings, so this figure is low) | Yes | Business C10026 / 006487A, Laws C10124 / 013614G, Nursing C10122 / 019877B: both codes on the live page, 3 of 3. A bare course code is not a URL ("course not found") |
| UQ | International Undergraduate and Postgraduate Guide (`international-guide-undergraduate-postgraduate.pdf`, 44 pages) | **No** | 0 | 0 CRICOS codes of the provider found; no program codes | n/a | n/a | n/a. Program codes and CRICOS codes appear only on each program page |
| RMIT | 2025 Higher education course list (`2025-he-course-list.pdf`, 155 pages) | **No** | 0 | 0 | n/a | n/a | n/a. It is a fee-band list (HECS), not a CRICOS list |
| Sydney | 2027-entry International Guide | **No** (and not used) | 0 usable | n/a | n/a | n/a | n/a |
| Deakin | 2025 International UG and PG Course Guides (links found) | **Unverified** | n/a | n/a | n/a | n/a | n/a. Download was challenged by Cloudflare (HTTP 403); not retried |
| QUT | 2027 International Quick Guide (link found) | **Unverified** (best candidate: described as listing course code and CRICOS code) | n/a | n/a | n/a | n/a | n/a. Download challenged (403) |
| Melbourne | No course guide. A 2027 International Fee Tables PDF exists and is described as listing course codes beside CRICOS codes | **Unverified** | n/a | n/a | n/a | n/a | n/a. Download challenged (403). Its handbook gives code-keyed URLs (for example `handbook.unimelb.edu.au/courses/b-envs`) with the CRICOS code, so it may already be bridgeable another way |
| La Trobe | An "International Course list" PDF (`International-Course-list.pdf`) is described as listing CRICOS codes; a 2027 undergraduate course guide is domestic-focused | **Unverified** | n/a | n/a | n/a | n/a | n/a. Download challenged (403). The handbook URL is the course code and robots.txt allows it |

**Sydney note:** I downloaded one copy of Sydney's international guide (same file under two links) before reading its robots.txt. That file, and the separate international admission guide, are both listed as disallowed in robots.txt. I read only enough to see that the degree courses carry no university course code, then **deleted both copies and excluded the guide**. The 2027-entry guide printed CRICOS codes only for English and preparation programs in what I saw.

### Universities without a usable guide

Of the 10 sampled universities:

- **Usable guide, both codes printed:** Monash, UNSW, UTS (undergraduate only).
- **No usable guide (checked):** UQ (the guide has no codes), RMIT (the list is fee bands), Sydney (guide disallowed by robots.txt, and no university course code on the degrees).
- **Unknown because the file could not be downloaded** (Cloudflare challenge): Deakin (2025 UG and PG guides), QUT (2027 Quick Guide), Melbourne (2027 International Fee Tables; no course guide), La Trobe (International Course list). If Iven saves these four files by hand I can run the same test on them.

Not covered: the other universities outside the 10 sampled (this sample does not say anything about them).

### Not verified

- The Deakin, QUT, Melbourne and La Trobe documents (only titles and search summaries seen).
- Guide editions: UNSW's file is named 2027; UTS's table is titled 2027; UQ's file path carries 2023-05 and its edition year was not read.
- Postgraduate coverage: UTS's table is undergraduate only; UNSW's guide covers the courses in its table.
- The UTS and UNSW pairs show that the codes agree between the guide and the live pages for 3 courses each, not for every row.


## Pilot build check (add-course-code-bridge, 6 Dec 2026)

Rebuilt the three link files with `scripts/course-links/build.mjs` from the extracted guide text (outside the repo): Monash 55 rows, UNSW 258, UTS 52 (62 parsed, 10 repeated rows), none dropped; every CRICOS code in `intl_courses` for the provider and not expired.

Real tool path against `askrighto_dev` (read-only): `get_international_course` for Monash 075119J (Nursing) and 085120M (IT) returned precision `course` with `?international=true`; UNSW 001916C (Arts) and UTS 019877B (Nursing) returned precision `candidate`; Melbourne 002153M (not in the bridge) returned the provider website, precision `provider`; `get_international_entry_checklist` and the domestic `search_domestic_courses` and `get_domestic_course` for Monash Nursing returned the domestic link (no parameter, audience `domestic`).

Live check of the returned links in a real browser: Monash m2006 and c2000 with `?international=true` redirected to `nursing-m2006` and `information-technology-c2000`, headings "Entry Requirements (International students)"; handbook M2006 shows CRICOS 075119J and C2000 shows 085120M; UNSW Bachelor of Arts page shows CRICOS 001916C and program 3409; UTS Bachelor of Nursing page shows CRICOS 019877B and course C10122.
