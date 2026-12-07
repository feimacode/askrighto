# Spec Delta

## ADDED Requirements

### Requirement: QUT links from its guide and active list
The system SHALL keep a link index for Queensland University of Technology built from its own published international study guide, keeping a pair only when the course code is on QUT's active courses list and the CRICOS code is a live QUT course in the CRICOS register, and SHALL resolve one CRICOS code printed with two course codes by the printed name equalling the register name, dropping both when no single row does.

#### Scenario: Retired or non-QUT course
- **WHEN** a guide pair's course code is not on QUT's active list, or its CRICOS code is not a live QUT course (for example a QUT College course)
- **THEN** the pair is not written and the generator reports it

#### Scenario: Two course codes for one CRICOS code
- **WHEN** the guide prints one CRICOS code with two course codes and only one has a printed name equal to the register name
- **THEN** that row is kept and the other is reported as dropped

### Requirement: QUT link and view
The system SHALL build a QUT link as `https://www.qut.edu.au/courses/<name slug>?international` for the international tools and `?domestic` for the domestic tools, SHALL label it `course` only for a row whose page was opened in a real browser and showed the course code and the CRICOS code, and `candidate` otherwise, and SHALL tell the agent to keep the parameter on every QUT link because QUT keeps the chosen view for later pages in the same browser.

#### Scenario: Verified row
- **WHEN** a QUT course with `via: page` is returned to an international tool
- **THEN** its link ends in `?international`, its precision is `course`, and the guard requires the banner "You are viewing international students' course information"

#### Scenario: Name that cannot form a slug
- **WHEN** a QUT course name has a "/" (a double degree) or "&"
- **THEN** the link is QUT's finder with precision `search`
