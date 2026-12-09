# Changelog

One section per release, newest first. The release notes on GitHub are this section. Every section starts with its listing impact, so whoever releases knows what to do in the directories ([docs/releasing.md](docs/releasing.md#4-update-the-listings)):

- `none`: same tools, same listing text. Nothing to do.
- `rescan`: a public tool was added, removed or changed its schema or annotations. Rescan or sync tools in each directory.
- `resubmit`: listing text, skills, icon or manifest changed. Upload the new ChatGPT zip and update the other listings.

## [Unreleased]

**Listing impact:** resubmit (upload the new directory zip to the OpenAI portal; the dev channel is CI only)

- Course page links (`add-course-code-bridge`, preview on the dev host): the course tools return `pageLink` beside `courseSearchUrl` and `providerWebsite`, built from each university's own guide for Monash, UNSW and UTS. It names the audience the answer is for, the heading the page must show, what is never quoted from the other audience's view (VCE, ATAR, selection ranks and VTAC for an international answer), and how to read it: a browser tool first, retry in the browser when a plain fetch fails, give the link and stop with no browser. The notices, server instructions, the domestic and international reading lists and the `domestic-course-research` and `intl-course-finder` skills say never mix audiences and always say which view was read. Skill and server text changed, so a listing resubmit is due with the next release.
- Course page links for the University of Melbourne (`add-unimelb-course-links`): 264 of its 428 CRICOS courses link to their `study.unimelb.edu.au` course page (68 verified from a page that printed the course code and CRICOS code together, 196 paired by exact name and labelled a candidate). Every Melbourne `pageLink` carries a short structure note written from the university's own pages (a bachelor's degree first, professional routes through graduate degrees, with the nursing, law and medicine examples) and tells the host never to assume a professional degree can be started straight from school. Skill and server text changed (resubmit).
- Course page links for QUT (`add-qut-course-links`): 111 of its 277 live CRICOS courses link to their `qut.edu.au/courses/<slug>` page, with `?international` or `?domestic` per audience. Pairs come from QUT's own 2027 International Study Guide, cross-checked against its active courses list; 110 pages were opened in a real browser and showed both the course code and the CRICOS code. The host is told to keep the parameter on every QUT link and to check QUT's banner for the view. Tool text changed (resubmit).
- Course page links for La Trobe University (`add-latrobe-course-links`): 232 of its 244 live CRICOS courses link to a `latrobe.edu.au` page: 107 to their course page with the view in the address (`#/overview?studentType=int` or `dom`), the rest to their handbook page. Pairs come from La Trobe's own handbook pages (451 read by a script 5 seconds apart); the host is told the part after `#` sets the view, that other campuses can carry other CRICOS codes, and to keep the fragment on every link. Tool text changed (resubmit).
- Course page links for the University of Queensland (`add-uq-course-links`): 299 of its 376 live CRICOS courses link to their `study.uq.edu.au` program page with `?studentType=international` or `?domestic`. Pairs come from UQ's own program pages (349 read by a script 3.2 seconds apart). The host is told that UQ applies the view with a script (a plain fetch always shows the domestic view), to keep the parameter on every link, to check the indicator, and not to quote the placeholder entry score (0000) shown before the international selections are made. Tool text changed (resubmit).
- Course page links for RMIT (`add-rmit-course-links`): 296 of its 502 live CRICOS courses link to their `rmit.edu.au` program page. Pairs come from RMIT's own program pages (311 read by a script 3.2 seconds apart). RMIT's page holds both the domestic and international text and chooses one from a cookie its own 'Student type' control sets, so the link carries no view: the host is told to select International on the page, check the summary, say which view it read, and never quote a plain fetch. Tool text changed (resubmit).
- Packaging: a fourth zip, `askrighto-chatgpt-directory.zip`, for the OpenAI portal. It declares `extensions.com.openai.auth.type: none` on the server, which the portal requires; the manual-install `askrighto-chatgpt-plugin.zip` keeps leaving it out, because ChatGPT desktop drops the server when it is there.
- Dev channel, as in open-design-agent-kit: pull requests go into `dev`, `main` only takes `dev` at a release or a `hotfix/*` branch (CI `pr-source` check), a nightly **Dev publish** pushes the `:dev` image for the dev host and rewrites the preview marketplace `feimacode/askrighto-next`, and `image.yml` no longer builds `:latest`. Plan: `openspec/changes/add-dev-channel`.

## [0.2.2]

**Listing impact:** resubmit (upload the new ChatGPT directory zip and submit the new commit to the Claude directory; deploy too, because the course server instructions changed)

- Fix: the OpenAI review test cases are now exactly five positive (two energy, three courses) and three negative. The OpenAI portal rejects any other count; 0.2.0 shipped eight and four. Kept: plans for a postcode, compare plans from a bill, a domestic course and where to read its entry requirements, the admissions centre for a state, and an international course search; negatives are general knowledge, an insurance recommendation and visa advice. `plugin:check` and the packaging test now require exactly these counts.
- Claude directory fixes (version 0.2.1 was refused by directory policy):
  - Course help is now written for adults: parents and guardians, careers advisers and teachers, and applicants aged 18 or over. The directory does not list products aimed at under-18s. The course skills, server instructions, listing text, review prompts, README, terms and privacy policy speak about "the applicant", never ask anyone's age, name or school, and say Ask Righto is for adults. This is Iven's choice of 4 Dec 2026 (reframe rather than drop domestic courses).
  - The icon moves to `.claude-plugin/icon.png`, where the directory wants it; the ChatGPT zip still carries it at `assets/icon.png`.
  - `documentationUrl` is gone from `plugin.json`, because the directory refuses fields it does not read. The icon, support, privacy and terms fields stay as listing fields.
  - The `energy-readings` skill no longer shows a `curl` command for the readings upload; it describes the HTTP PUT in words. The directory flags download-and-run commands in skills.

## [0.2.1]

**Listing impact:** rescan (the widget template's CSP and description change; tools are unchanged)

- Fix: the widget template no longer allows images from about fifteen third-party hosts (Gravatar, Unsplash, Amazon and others) and OpenStreetMap tiles, which `registerInkview` adds by default. The OpenAI directory scan flagged every tool with "a template where a CSP is either missing or too broad". Ask Righto's components load nothing from outside the chat, so the template now declares no outside domains (`resourceDomains` and `connectDomains` empty), as open-design-agent-kit does.
- Fix: the widget template has its own description instead of the energy plan description, which hosts showed for every tool.

## [0.2.0]

**Listing impact:** resubmit (first directory submission: energy, domestic courses and international courses)

- The listing covers energy, domestic courses and international courses, by Iven's decision of 2 Dec 2026. `/mcp` lists 16 tools (`publicTools`; production sets `ASKRIGHTO_PUBLIC_VERTICALS=energy,courses-domestic,cricos`). Health cover, home loans and careers stay loaded on the internal route, and their skills move to `skills-held/`, outside every package. This narrows the 28 Nov 2026 "everything public" decision for the listing. Plan: `openspec/changes/narrow-first-listing`.
- Listing text, default prompts, release notes, the Gemini sheet and the OpenAI review test cases (eight positive, four negative) now cover courses as well as energy.
- Support: support@feimacode.com, at `docs/support.md`. The privacy policy and terms are final (no longer drafts) and mention course searches.
- Energy skills offer, once, to find the latest bill or a distributor's readings file in the user's email through the host's own email connector, reading that one message only; the server sees only the confirmed figures. Plan: `openspec/changes/add-email-document-lookup`.
- Course and occupation search no longer fail on filler words, place words, synonyms or one-letter typos. "Nursing degree in Melbourne" finds nursing courses (Melbourne campuses first), "doctor" finds Medicine, "software developer" finds Software and Applications Programmers, "nusing" finds nursing. Every content word must still be satisfied, results are ordered by match quality, each row says how it matched when not exact, and an empty result names the unmatched words and the nearest names. A new optional `keywords` list lets the host pass synonyms. Why: the old all-words substring rule returned nothing as soon as one word differed from the published name. Plan: `openspec/changes/improve-search-matching`.

## [0.2.0-beta.2]

**Listing impact:** resubmit (pre-release; deploy to the single production instance to test, do not update the directory listings until 0.2.0)

- The public `/mcp` route now serves every vertical, not energy alone: uni courses and admissions (Victoria, NSW, the ACT, Queensland; CRICOS index plus official links), international course search, home loan rates and repayments, health cover products and rules, and career outlook. There is no separate internal connector or internal plugin any more. Public tools go from 9 to 29 (`publicTools` in `plugin/askrighto.config.json`). Health cover, home loans and careers go public before their legal views, by Iven's decision of 28 Nov 2026 (`src/core/promotion-waivers.json`); remove a vertical from `ASKRIGHTO_PUBLIC_VERTICALS` to roll it back.
- Skills grow from six to sixteen: admissions timeline, career outlook, course compare, domestic course research, entry pathways, health cover comparison, home loan comparison, interstate applicant, international course finder, scaling reader and subject prerequisite check, beside the energy skills.
- Answer first: courses, health cover, home loans, careers and energy now give an answer from what the user has said, then offer to refine it. Health cover shows the Lifetime Health Cover rule when no age is given.
- Courses: state-neutral admissions sources (VTAC, UAC, QTAC), search matches whole words, results show as cards. The international course finder explains topic searches and, on a thin result, shows counts by level and sector and the filter to relax. Career search suggests occupations when it finds none.
- Operations: the monthly health cover load can run from a local computer through an SSH tunnel with certificate checks against the real host, and fails clearly on an unclosed product; CI evals include an answer-first set.

## [0.2.0-beta.1]

**Listing impact:** none (pre-release; the public energy tools and skills are unchanged)

- Internal only: domestic courses and home loans are now index-only (no source data stored); added the pass-through CDR home loan proxy (`list_home_loan_lenders`, `get_home_loan_products`) on the internal route; home loan evals and a weekly live smoke check.
- Internal only: dropped the retired VCE admissions load commands from CI.

## [0.1.1]

**Listing impact:** none (not yet listed; the ChatGPT zip changes)

- Fix: the ChatGPT zip now brings the Ask Righto server with it. Its `mcp.json` no longer carries an `extensions.com.openai.auth` block; with that block ChatGPT desktop installed the six skills but not the server, so the tools were missing.
- Fix: `release:bump` tags without a commit when every file already has the version, commits only the version files, and refuses an existing tag.
- Docs: where each ChatGPT install route works (uploaded zip: desktop app only; custom MCP server: web).

## [0.1.0]

**Listing impact:** resubmit (first listing)

- First release of the hosted server at `askrighto.feimacode.com/mcp`: Australian electricity and gas plans from public retailer data (search, plan details, cost comparison from a bill, interval readings or typical usage, current-plan lookup), each figure with its source and as-of date.
- Plugin packages for Claude, ChatGPT and the Gemini CLI with six energy skills, the listing metadata, icon, privacy policy and terms.
- Courses, health cover and home loans stay on the internal route and are not in any package.
