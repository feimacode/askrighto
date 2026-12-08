# Spec Delta

## ADDED Requirements

### Requirement: UQ links from its program pages
The system SHALL keep a link index for the University of Queensland whose rows pair a program code with the CRICOS code printed on that program page, and SHALL link a row to `https://study.uq.edu.au/study-options/programs/<path>?studentType=international` for international tools and `?studentType=domestic` for domestic tools, labelled `course`.

#### Scenario: International link
- **WHEN** an international tool returns a UQ course
- **THEN** its link ends in `?studentType=international`, its audience guard requires the indicator "I'm an international student", and its text says a browser is needed because the page applies the view with a script, and that the parameter stays on every UQ link

#### Scenario: Several CRICOS codes for one program code
- **WHEN** a program page prints more than one CRICOS code
- **THEN** each live code gets a row with the same program code and path
