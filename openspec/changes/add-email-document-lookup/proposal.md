# Proposal

## Why

Most energy bills and health insurance renewal notices now arrive by email, and most host assistants can read the user's email once the user connects it. The invoice is the best single input the energy journeys can have (`add-energy-invoice-first`), and a policy or renewal notice is the best input for health cover (premium, excess, cover level, rebate tier). Today the skills ask the user to attach or retype the document, which is the step where people stop.

Iven (1 Dec 2026) asked whether to bill for using emailed bills or policies. Decision: **no connector and no billing from us**. The host's own email connector does the reading; Ask Righto only adds a free step to its skills that prompts the user to use it. This keeps the stateless rule (AGENTS.md rule 3) and the "tools never see identifiers" rule, and needs no new server code.

## What Changes

- **Skills only.** A shared "find the document in email" step in the guidance that generates `energy-current-plan`, `energy-readings` and `health-cover-comparison`, placed where the skill now asks for the invoice or policy:
  1. Offer, once, in one line: "If your latest bill is in your email, I can find it and read it for you. You stay in control: I read that one message only."
  2. If the user says yes and the host has an email connector, search for the latest document (phrases in `design.md`), open only the best match, and say which message (sender, date, subject) it read.
  3. If the host has no connector connected: say where to connect it (Claude: Customize > Connectors > Gmail or Microsoft 365; ChatGPT: the Gmail or Outlook app under Connected accounts; Gemini: Google Workspace under Connected Apps) and offer to wait, or to use the fallback. Where the host supports connecting mid-chat (Gemini offers it; Claude via the connectors menu), say so; never try to connect silently.
  4. Read the figures, show them back and get the user's confirmation before any tool call (existing invoice step).
  5. Fallback in every case: attach the PDF, photo or screenshot, read the figures out from the online account, or type them. The tools already take typed figures.
- **Privacy rules in the step** (also added to `ask-righto-grounding`): read one document only; never open other messages, never browse the mailbox, never send, reply, move or label; never put the name, address, account number, NMI or member number into an Ask Righto tool or repeat them; never summarise unrelated mail; say what was read and from which message; if the search returns several candidates, show sender and date only and let the user pick.
- **Placement (Iven, 2 Dec 2026):** the email offer sits at the invoice step (after the postcode and the home or business answer), not in the first reply of `energy-start`.
- **Usage file from the distributor:** the same step is added to `energy-readings`. A user who has asked their distributor or retailer for interval data often finds the NEM12 or CSV in email (attachment or download link, sometimes zipped). The host searches for it, reads that one attachment, and follows the existing readings steps (paste if small, upload link or the NEM12 recipe if long). A user who has not asked yet is pointed to the distributor request (about 10 business days) and the email arrives later; the step says to come back to it.
- **Insurance later:** the same step is documented for other policy types (see `design.md`) but only health cover is changed now. Others wait for the legal view (AGENTS.md rule 5).

Data source: none new. The document is the user's own and is read by the host, never sent to us. Hosts affected: Claude, ChatGPT and Gemini (skill text, plugin packages and the server instructions guidance that `energy-start` mirrors).

Out of scope:

- Any Ask Righto email connector, OAuth, mailbox access or token storage; any billing or paid tier (decided 1 Dec 2026).
- New tools or tool inputs; storing or forwarding any document text.
- Auto-connecting without the user's consent; trying to bypass a host's permission prompt.
- Comparing general insurance (car, home, travel, contents) until there is a legal view.
- Hosts that cannot read email at all: they get the fallback only.

## Capabilities

### New Capabilities

- `email-document-lookup`: a host-neutral skill step that finds, reads and confirms the user's latest bill or policy from their own email connector.

### Modified Capabilities

- `energy-invoice-intake` (via `add-energy-invoice-first`): the invoice step gains the email route ahead of "attach or type".
- `health-cover-skills`: the intake step gains the policy or renewal notice route.

## Impact

- Changed: `src/guidance/energy/energy-current-plan.md`, `energy-readings.md`, `src/guidance/shared.ts` (new shared block), `plugin/skills/health-cover-comparison/SKILL.md`, regenerated skills and journeys, `docs/skills/activation-prompts.md`, `docs/evals.md`, `docs/legal/privacy.md` (one sentence: the host reads the email, we never receive it).
- Added: `docs/email-lookup.md` (host support table, search phrases, tested results), eval prompts, a guidance test that the step forbids sending identifiers.
- No server code, no migration, no new data.
