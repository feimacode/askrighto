# Tasks

## 1. Verify

- [ ] 1.1 Re-read each host's help page for email connectors (Claude Gmail and Microsoft 365, ChatGPT Gmail and Outlook, Gemini Workspace) and update the table in `design.md`; settle the Claude plan-availability conflict
- [ ] 1.2 Trial with a redacted energy bill email and a health renewal email in each host: record whether the assistant finds the message, reads a PDF attachment, and respects "one message only"
- [ ] 1.2b Trial a distributor NEM12 email (attachment, zipped, and download-link forms) in Claude with Iven's test email
- [ ] 1.3 Check the search phrases against five real retailer and insurer emails

## 2. Build

- [x] 2.1 Add the shared email-lookup block to `src/guidance/shared.ts` and include it in `energy-current-plan` (at the invoice step) and `energy-readings` (distributor usage file, with the wait-for-it note); regenerate skills and journeys; verify the stale-copy test passes
- [x] 2.2 Add the same step to `plugin/skills/health-cover-comparison/SKILL.md` (policy or renewal notice, fields, no member number or names)
- [x] 2.3 Add a guidance test: the step forbids sending identifiers, forbids write actions, offers the fallback, and says to ask only once
- [x] 2.4 Add activation and eval prompts (email found, no connector, declined, wrong message, no email access host) to `docs/skills/activation-prompts.md` and `docs/evals.md`
  - Done in cloud: activation prompts only; `docs/evals.md` not changed (the evals need a host with an email connector).
- [x] 2.5 Write `docs/email-lookup.md`; add one sentence to `docs/legal/privacy.md` that we never receive the user's email

## 3. Before shipping

- [ ] 3.1 Iven reviews the wording for directory review risk (no wording that asks for mailbox access)
- [ ] 3.2 Check the data licence and host terms are still current (no new data; confirm host connector terms)
- [ ] 3.3 Rebuild plugin packages (`npm run plugin:build`)
