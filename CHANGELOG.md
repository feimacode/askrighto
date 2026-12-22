# Changelog

One section per release, newest first. The release notes on GitHub are this section. Every section starts with its listing impact, so whoever releases knows what to do in the directories ([docs/releasing.md](docs/releasing.md#4-update-the-listings)):

- `none`: same tools, same listing text. Nothing to do.
- `rescan`: a public tool was added, removed or changed its schema or annotations. Rescan or sync tools in each directory.
- `resubmit`: listing text, skills, icon or manifest changed. Upload the new ChatGPT zip and update the other listings.

## [0.2.5]

**Listing impact:** resubmit (upload the new ChatGPT directory zip; nothing changes for Claude or Gemini except the version)

- The OpenAI category is now "Education & Research" instead of "Productivity". The portal's validation said a more specific category fits. Of OpenAI's thirteen categories this is the only specific one that describes a large part of the product (university courses); none covers energy plans. The zip check now refuses a category OpenAI does not list.

## [0.2.4]

**Listing impact:** rescan (tool descriptions, one parameter description and the server instructions changed; redeploy the server first, because the directories read the live server)

- Claude refused the connector as "aimed at under-18s". That review reads the live MCP server, which still ran 0.2.1, before the adults-only wording of 0.2.2. This release finishes that wording in what the server returns:
  - Every course tool description now opens by saying it is for adults, so it shows in the tool list and not only in the server instructions.
  - Parameter text, tool results and reading checklists say "the applicant" or "the user" where they said "the student". Official page titles, "student visa" and "international students" stay, because those are the published terms.
- Fix: the domestic course instructions said "applicant visa" (a slip in the 0.2.2 rewording). They say "student visa" again.
- No tool, input or output field was added or removed.

## [0.2.3]

**Listing impact:** resubmit (upload the new ChatGPT directory zip; nothing changes for Claude or Gemini, and the server needs no redeploy beyond 0.2.2's)

- Fix: OpenAI refused 0.2.2 (reason 2.1) because the developer name "feimacode" differs from the verified name "FENG XU". The ChatGPT package now names "FENG XU" as author and `developerName`, set by `openai.developer` in `plugin/askrighto.config.json`. The Claude plugin, marketplace and Gemini files still name feimacode. Support email, licence and links are unchanged. Same approach as `feimacode/open-design-agent-kit`.
- Bumped from 0.2.2 rather than reusing it, because the OpenAI portal already holds a rejected 0.2.2; 0.2.2 was never tagged, so its changes ship in this release.
- Packaging: a fourth zip, `askrighto-chatgpt-directory.zip`, for the OpenAI portal. It declares `extensions.com.openai.auth.type: none` on the server, which the portal requires; the manual-install `askrighto-chatgpt-plugin.zip` keeps leaving it out, because ChatGPT desktop drops the server when it is there.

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
