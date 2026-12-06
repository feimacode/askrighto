# Spec Delta

## Purpose
Send a host's browsing assistant to the right university page for a CRICOS course, say how sure the link is, say which student mode the page must show, and tell the assistant how to check it is the right page, without the server storing or reading any course fact.

## ADDED Requirements

### Requirement: Link index holds identifiers only
The system SHALL keep, per pilot provider, a file of rows that each hold the CRICOS course code, the university's course code, the course name as printed in the provider's own published guide, completed from the CRICOS name where the printed line wrapped (for matching and slug building only), and no other course fact. Each file SHALL name its source document, edition year, read date and generation date. The system SHALL NOT store text from the guide or the guide itself.

#### Scenario: Row content
- **WHEN** a link index file is loaded
- **THEN** every row has a CRICOS code and a university code, and the loader rejects a file that has a field outside the allowed set or a missing source name, edition, read date or generation date

#### Scenario: Pairs are unique
- **WHEN** two rows share a CRICOS code or a university code
- **THEN** the loader rejects the file and names the duplicate

### Requirement: Guide pairs agree with the CRICOS register
The generator SHALL keep a row only when its CRICOS code exists in the CRICOS course data for that provider, and SHALL report the rows dropped and why.

#### Scenario: Unknown CRICOS code
- **WHEN** a guide row carries a CRICOS code that is not in the register for that provider
- **THEN** the row is not written and is listed in the generator's report

### Requirement: pageLink on course tool results
The system SHALL return a `pageLink` object `{ url, precision, audience, method, checkedOn, verifyBy, modeNote? }` on each course in `search_domestic_courses`, `get_domestic_course`, `search_international_courses`, `get_international_course` and `get_international_entry_checklist`, in addition to the existing `courseSearchUrl` and `providerWebsite` fields, which SHALL remain unchanged.

#### Scenario: Course in the bridge
- **WHEN** a course's CRICOS code is in a provider's link index
- **THEN** its result carries a `pageLink` built by that provider's rule, with `checkedOn` set to the date the rule was last checked on the live site

#### Scenario: Course not in the bridge
- **WHEN** a course's CRICOS code is not in any link index
- **THEN** its `pageLink` is the provider's search or finder link with precision `search`, or the provider's website with precision `provider` when no search link is held, and no field is invented

### Requirement: Precision labels are honest
The system SHALL label a link `course` only when a rule that was verified against the live site for that provider builds a URL that reaches that course's own page. It SHALL label a name-derived URL `candidate`, a finder or search URL `search`, and a home page `provider`. A `candidate`, `search` or `provider` link SHALL never be labelled `course`.

#### Scenario: Monash row
- **WHEN** a Monash course is in the index
- **THEN** its link has precision `course` and is `https://www.monash.edu/study/courses/find-a-course/<course code in lower case>` (the site redirects it to the canonical page)

#### Scenario: UNSW and UTS rows
- **WHEN** a UNSW or UTS course is in the index
- **THEN** its link is a name-slug URL with precision `candidate` and the result says the agent must check the page before quoting it, because a bare course code is not a URL at those universities

#### Scenario: Name that cannot form a slug
- **WHEN** the printed name is split or incomplete (for example a UTS row printed under a heading)
- **THEN** the link falls back to the provider's finder link with precision `search`

### Requirement: Audience and mode
The system SHALL state the audience a link is for (`international` or `domestic`) and SHALL build the international URL for the international tools and the domestic URL for the domestic tools where the provider's rule has a mode in the URL. Where the mode is not in the URL, `modeNote` SHALL tell the agent which control to use, and the result SHALL tell the agent to say which mode it read.

#### Scenario: Monash international
- **WHEN** `get_international_course` returns a Monash course
- **THEN** its `pageLink.url` ends in `?international=true`, its `audience` is `international`, and `modeNote` says the mode is not remembered from page to page

#### Scenario: Monash domestic
- **WHEN** `get_domestic_course` returns a Monash course
- **THEN** its `pageLink.url` has no mode parameter and its `audience` is `domestic`

#### Scenario: Mode only in a page control
- **WHEN** a UNSW course is returned
- **THEN** `modeNote` says the page opens in its default mode and names the control for the other mode

### Requirement: Verify before quoting
Each `pageLink` SHALL carry `verifyBy` naming what the agent checks on the page before quoting it: the course title words and, where the university prints it on that page, the CRICOS course code. The tool text, the course instructions and the two course skills SHALL tell the agent to quote only after the check passes, and otherwise to say so and give the search link.

#### Scenario: Check fails
- **WHEN** the page the agent opens does not show the expected title or code
- **THEN** the agent tells the user it could not confirm the page and gives the `search` link, quoting nothing from the page

### Requirement: Browser-first ladder
The tool text and skills SHALL tell the agent to use a browser connector if the host has one, otherwise a page fetch, and when the page shows a bot check, a login or no content, to give the link and stop. The text SHALL say the agent never solves or evades a check.

#### Scenario: Bot check
- **WHEN** the university page returns a bot check
- **THEN** the agent gives the link to the user and does not retry

### Requirement: No server fetching
The server SHALL NOT request, read or store any university page. It builds a link from the index and the rule only.

#### Scenario: Link build is offline
- **WHEN** a `pageLink` is built
- **THEN** no network request to the provider is made

### Requirement: Wording stays factual
The `pageLink` text and the new instructions SHALL contain no banned advice wording (best, recommended, should apply) and no claim about entry, fees or scores.

#### Scenario: Banned words
- **WHEN** the tool descriptions and result text are scanned
- **THEN** none of the banned words from the existing guidance test appear

### Requirement: Rights record
The system SHALL record the link index in the rights register with its source documents, edition years, read dates, the owner decision (Iven, 6 Dec 2026) and the condition that only identifiers and URL inputs are stored.

#### Scenario: Register agrees
- **WHEN** the rights test runs
- **THEN** `docs/data-rights.md` and `src/core/rights.json` agree on the `course-link-index` entry

### Requirement: Browser first, retry in the browser, never the other mode
Each `pageLink` SHALL say what to read it with (`readWith`) and how (`howToRead`). A link whose provider blocks plain fetches or whose mode is a page control SHALL say `browser`, and SHALL tell the agent to open it in a browser tool if it has one, to retry in the browser tool when a fetch fails, shows a bot check or comes back empty, and to give the user the link and stop when it has no browser tool. The text SHALL forbid reading the other mode's page instead and SHALL tell the agent to say so when the page for the requested mode cannot be read.

#### Scenario: Plain fetch fails on Monash
- **WHEN** a page fetch of a Monash link fails
- **THEN** the agent is told to retry in a browser tool, and not to substitute the domestic page for the international one

#### Scenario: No browser tool
- **WHEN** the host has no browser tool and the fetch fails
- **THEN** the agent gives the user the link, says the page could not be read, and quotes nothing
