# Spec Delta

## ADDED Requirements

### Requirement: Melbourne links from its own pages
The system SHALL keep a link index for the University of Melbourne whose rows are paired either from a course page that printed the course code and the CRICOS code together (`via: page`) or from an exact and unique match of the CRICOS course name to a page in the university's own sitemap (`via: name`, page not read), and SHALL label a `via: page` link `course` and a `via: name` link `candidate`.

#### Scenario: Page-verified row
- **WHEN** a Melbourne course is in the index with `via: page`
- **THEN** its `pageLink` is `https://study.unimelb.edu.au/find/courses/<level>/<slug>/` with precision `course`, and carries the handbook link for its course code

#### Scenario: Name-matched row
- **WHEN** a Melbourne course is in the index with `via: name`
- **THEN** its `pageLink` has precision `candidate` and says the page was not read, so the CRICOS code must be confirmed on it before quoting

#### Scenario: Not in the index
- **WHEN** a Melbourne course has no row
- **THEN** its link is the provider's finder or website with precision `search` or `provider`

### Requirement: Melbourne audience view
The Melbourne `pageLink` SHALL say that the page opens in the Domestic students view and holds both views behind a Domestic students / International students option under "Showing information for", that no URL setting was found, and that the international view prints the course code, an International VTAC code and the CRICOS code.

#### Scenario: International answer
- **WHEN** an international tool returns a Melbourne course
- **THEN** the audience guard requires the International students option to be selected and the CRICOS code to be shown, and the agent must say which view it read

### Requirement: Provider structure note
The system SHALL add to every `pageLink` for a University of Melbourne course a short structure note written from the university's own pages, naming those pages and the read date, SHALL tell the host to read them and the course's own page, to say when the course asked about is graduate-entry and what its page gives as the entry route, and never to assume a professional degree can be started straight from school. The note SHALL contain no figure.

#### Scenario: Graduate-entry course
- **WHEN** the host is asked about a Melbourne professional course such as the Master of Nursing Science
- **THEN** the result carries the structure note and the host says the course is a graduate degree and what its page says about entry

### Requirement: Row fields for non-guide pairs
The loader SHALL allow `path` and `via` on a row, SHALL make `code` optional only for `via: name`, and SHALL allow one course code to pair with several CRICOS codes for the `unimelb` rule only.

#### Scenario: Name row without a code
- **WHEN** a row has `via: name` and no `code`
- **THEN** it loads, and a row with `via: page` or no `via` and no `code` is rejected
