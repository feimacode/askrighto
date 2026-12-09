# Spec Delta

## ADDED Requirements

### Requirement: RMIT links from its program pages
The system SHALL keep a link index for RMIT whose rows pair a plan code with a CRICOS code printed in that program page's plan table, SHALL link a row to its program page address without a parameter (RMIT's view cannot be set by a link), and SHALL label the link `course`.

#### Scenario: International link
- **WHEN** an international tool returns an RMIT course
- **THEN** its guard requires the 'International' option under 'Student type:' to be selected and the summary to show 'Entry score: See admissions' and AU$ fees, and its text says the link cannot carry the view, that RMIT's cookie is set by the page's own control, that a plain fetch mixes both views and must not be quoted, and that the plan line showing the course's CRICOS code identifies it

#### Scenario: Several CRICOS codes on one page
- **WHEN** a program page prints more than one CRICOS code
- **THEN** each live code gets a row with the same plan code and path
