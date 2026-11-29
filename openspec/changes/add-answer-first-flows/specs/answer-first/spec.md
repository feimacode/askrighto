## ADDED Requirements

### Requirement: Answer first across verticals
Each vertical's host instructions and skills SHALL tell the host to run a search or calculation with whatever the person has said, show the result, say what it assumed or left open, and invite one or two further details that would make it more accurate.

#### Scenario: Vague first message
- **WHEN** a person asks a first question with only a topic or a place
- **THEN** the first reply calls a search tool and shows what it found
- **AND** it names the assumptions and offers at most two follow-up questions

### Requirement: Stops that remain
The system SHALL keep its privacy limits, refusals and status questions: it SHALL NOT ask for names, account or meter identifiers, member numbers, medical conditions, or income for credit; and it SHALL ask once whether a course student is domestic or international, and whether energy plans are for a home or a business, only when that decides which tools apply.

#### Scenario: Status unclear
- **WHEN** it is unclear whether a course student is domestic or international
- **THEN** the host asks once, in one sentence, and does not guess

### Requirement: No invented inputs
An assumption SHALL be a stated default or a range computed by a tool from stored rules or published data, shown with the result. The system SHALL NOT invent a usage, income, rate or entry figure.

#### Scenario: Energy with no bill
- **WHEN** a person has no invoice and gives only a household size
- **THEN** the estimate is labelled typical for that household size (the AER benchmark), not the person's own, and the invoice or readings are offered for an accurate comparison

### Requirement: Courses start from the index
The domestic and international course skills SHALL search the CRICOS index with what the first message gives, and ask the student's state only when the question reaches admissions rules or dates.

#### Scenario: Course question with no state
- **WHEN** a student asks which courses exist in a field
- **THEN** the host searches before asking anything about the state

### Requirement: Home loans start from published rates
The home loan skill SHALL read published rates for a few lenders with a stated default (owner-occupier, principal and interest, variable) before asking about the loan, and SHALL still refuse approval, borrowing capacity and switching questions.

#### Scenario: "Show me some home loan rates"
- **WHEN** a person asks this with no other detail
- **THEN** the host reads the lenders' published rates, quotes them with link and time, names the default, and asks which differ for the person
