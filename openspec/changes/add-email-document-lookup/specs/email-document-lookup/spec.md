# Spec Delta

## Purpose
Lets a host assistant find and read the user's latest energy bill or health policy notice from the user's own email connector, one document only, before comparing.

## ADDED Requirements

### Requirement: Offer the email route once
The skills SHALL have the host offer, once per conversation, to look for the latest bill or policy notice in the user's email, and SHALL NOT repeat the offer after the user declines.

#### Scenario: User has a bill but no file at hand
- **WHEN** the skill reaches the invoice or policy step and the user has no document attached
- **THEN** the host offers to find it in their email and, if declined, falls back to attach, read-out or typed figures

### Requirement: Connect only with the user's consent
The skills SHALL tell the user where to connect an email connector in their host and SHALL NOT ask for credentials, connect silently or work around a permission prompt.

#### Scenario: No connector connected
- **WHEN** the host has no email connector connected
- **THEN** the host says where to connect one, or accepts the host's own offer to connect, and otherwise uses the fallback

### Requirement: One document, read only
The host SHALL open only the single best matching message, SHALL say its sender, date and subject, SHALL NOT send, reply, move or label mail, and SHALL NOT read or summarise other messages.

#### Scenario: Several candidates
- **WHEN** a search returns more than one plausible message
- **THEN** the host shows only sender and date and lets the user pick

### Requirement: Confirm before comparing
The host SHALL show the figures read from the email and obtain the user's confirmation before calling an Ask Righto tool, and SHALL label them as read from the user's email at the time read.

#### Scenario: Message holds no figures
- **WHEN** the message only links to an online portal or has no figures
- **THEN** the host says so and asks for the PDF, a read-out or typed figures

### Requirement: No identifiers reach a tool
The host SHALL NOT put the user's name, address, account number, NMI, member number or policyholders' names into any Ask Righto tool or repeat them.

#### Scenario: Bill carries an NMI
- **WHEN** the host reads a bill showing an NMI
- **THEN** it passes only usage, rates, retailer, plan and distributor to tools

### Requirement: Fallback on every host
Where the host cannot read email, the skills SHALL continue with attach, read-out or typed figures.

#### Scenario: Host without email access
- **WHEN** no email connector exists
- **THEN** the journey continues without error or repeated prompting

### Requirement: Placement at the invoice step
The email offer SHALL appear at the invoice step of `energy-current-plan` and the policy step of `health-cover-comparison`, and SHALL NOT be added to the first reply of `energy-start`.

#### Scenario: Energy start
- **WHEN** a person asks about energy plans
- **THEN** the host asks home or business and postcode first and mentions email only when it reaches the invoice step

### Requirement: Distributor usage file by email
The `energy-readings` skill SHALL have the host offer to look for an interval data file (NEM12 or CSV) the person requested from their distributor or retailer, read that one attachment, and continue with the existing readings steps.

#### Scenario: Data not yet received
- **WHEN** the person has not received the file
- **THEN** the host says it can take about 10 business days, offers the invoice or benchmark route meanwhile, and does not search again unprompted

#### Scenario: File cannot be opened
- **WHEN** the attachment is zipped or unreadable by the host
- **THEN** the host asks the person to save and attach it, or to request a CSV, and does not guess figures
