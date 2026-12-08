# Spec Delta

## ADDED Requirements

### Requirement: La Trobe links from its handbook
The system SHALL keep a link index for La Trobe University whose rows pair a handbook course code with the CRICOS code printed on that handbook page, and SHALL link a row with a verified course slug to its `www.latrobe.edu.au/courses/<slug>` page with a fragment that sets the view (`#/overview?studentType=int` for international tools, `dom` for domestic tools) and the year, and any other row to its handbook page.

#### Scenario: Row with a slug
- **WHEN** an international tool returns a La Trobe course whose row has a path
- **THEN** its link ends in `#/overview?studentType=int&year=2027`, its precision is `course`, and `handbookUrl` is the handbook page for the course code

#### Scenario: Row without a slug
- **WHEN** a La Trobe course's row has no path (another campus, or no page was verified)
- **THEN** its link is the handbook page for the course code, with a note that the page is a structure and code check and where to find the entry requirements

### Requirement: La Trobe view and campus note
The La Trobe link text SHALL say that the fragment sets the view and is not seen by the server, that the page adds a default campus (Melbourne) and other campuses can carry other CRICOS codes so the code shown must be checked, and that La Trobe keeps the chosen view in the browser so the fragment stays on every link.

#### Scenario: International answer
- **WHEN** an international tool returns a La Trobe course
- **THEN** the audience guard requires the text "Course information for international students" and the CRICOS code to be shown
