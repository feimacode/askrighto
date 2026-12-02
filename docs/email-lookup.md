# Finding a bill, policy notice or usage file in the user's email

Status: guidance built (`add-email-document-lookup`); host trials not yet run.

Ask Righto has no email connector and takes no mailbox access. The skills tell the user's own assistant to offer, once, to look for the document in the user's email if the assistant already has a connector, to read one message, to confirm the figures and then call our tools. The rules are in `src/guidance/shared.ts` (`EMAIL_LOOKUP_RULES`, shown in the `ask-righto-grounding` skill); the step is in `energy-current-plan` (bill), `energy-readings` (distributor usage file) and `health-cover-comparison` (renewal notice).

## Hosts (vendor help pages read 1 Dec 2026; recheck before user-facing text)

| Host | Email | Connect | Notes |
|---|---|---|---|
| Claude | Gmail; Microsoft 365 connector separate | Customize > Connectors | Pages disagree on plans and on read-only; attachments up to about 12 MB and needs code execution |
| ChatGPT | Outlook app; Gmail on some plans | App's Connected accounts | Has read and send scopes; PDF and zip support untested |
| Gemini | Gmail via the Google Workspace app | Customize > Connectors, or accept the connect offer | Only host documented to offer to connect mid-chat |

## Search phrases

- Energy bill: retailer name with "bill", "invoice", "tax invoice", "your energy bill is ready".
- Usage file: distributor or retailer name with "interval data", "meter data", "NEM12", "usage data", "consumption data". It can take about 10 business days to arrive.
- Health: insurer name with "renewal", "premium change", "policy schedule", "certificate of currency", "your cover".

## Trial results

None yet. Record per host: found the right message, read the PDF or CSV, opened one message only, never sent or moved mail.

## Later

Car, home and contents insurance renewal notices wait for a legal view (AGENTS.md rule 5).
