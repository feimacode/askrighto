## Context

Host facts, read from each vendor's help pages on 1 Dec 2026 (re-check before shipping; these pages change):

| Host | Email it reads | Connect | Can the assistant prompt or auto-connect? | Read or write |
|---|---|---|---|---|
| Claude | Gmail (Google Workspace connectors); Microsoft 365 connector separately | Customize > Connectors > Connect, sign in to Google. Team and Enterprise need an owner to enable it first. Docs say Pro, Max, Team, Enterprise; the support page says all users: unresolved. | Turned on per chat via "+" > Connectors. Docs describe a connect prompt for Docs/Sheets/Slides but not Gmail. Treat as: tell the user where to click. | Gmail doc: read-only. Support page also lists send/reply with approval. Read attachments up to about 12 MB, needs code execution on. Cannot see embedded images. |
| ChatGPT | Outlook Email app (Microsoft account); Gmail app via connectors for business/enterprise plans | "Connected accounts" > Connect another account; workspace admin and Microsoft Entra consent may be needed | Not described. Treat as: tell the user. | Outlook app has read and send scopes. Admins can limit to read actions. Attachments via list and fetch actions; PDF support not stated. |
| Gemini | Gmail through the Google Workspace app in Connected Apps | Customize > Connectors, or accept the offer to connect when asked | Yes: "you'll get the option to connect it" when Workspace is not yet connected. Needs History on and Gmail smart features on. | Reads and answers; cannot read images in Gmail. PDF attachment reading is not stated. |

None of the three pages names an Australian restriction, but Gemini says availability varies by location, and the Gemini custom-app route is US-only for now (`docs/listing/gemini.md`). Personal Gmail is the most common case; Outlook and Microsoft 365 matter for work accounts. Many bills arrive as a link to an online portal, with the figures in a PDF attachment or not in the message at all.

## Decisions

1. **Skill text, not a tool.** A tool cannot reach the user's email and must not (rule 3). The step is guidance the host follows with its own connector, so it works wherever the skill loads and degrades to the existing attach-or-type route.
2. **Ask once, then act narrowly.** One offer, one search, one message opened. The host says which message it read. No browsing, no summarising other mail.
3. **No silent connection.** Where a host can offer to connect mid-chat (Gemini), the skill tells the host to let the user accept the host's own prompt. Elsewhere it tells the user the path. We never ask for credentials and never describe a way around a permission prompt.
4. **Confirm before comparing.** The extracted figures go back to the user for confirmation (existing invoice step). Wrong extraction is the main risk (a different retailer's email, last year's bill, a marketing "your bill is ready" email with no figures).
5. **Grounding.** Figures read from an email are the user's own and are labelled "read from your email dated X by your assistant, not from Ask Righto's data", with the time read, consistent with the browsed-facts rule. They are inputs to tools, never outputs presented as facts about the market.
6. **Search phrases (host-side, not tool parameters).** Prefer the user's own retailer or insurer name if known. Energy: sender or subject containing the retailer name with "bill", "invoice", "tax invoice", "your energy bill is ready", "statement"; newest first; exclude "payment received" and "smart meter" mails. Retailers to name in the guide: Origin, AGL, EnergyAustralia, Red Energy, Alinta, Simply Energy, Momentum, Lumo, Amber, 1st Energy, Powershop, Sumo, Dodo, OVO, Tango. Health: sender or subject containing the insurer name (Medibank, Bupa, HCF, nib, HBF, AHM, Australian Unity, Teachers Health, CBHS, GMHBA, Defence Health) with "renewal", "premium change", "policy schedule", "certificate of currency", "membership", "your cover"; prefer the most recent renewal notice (it states the new premium and the rebate tier). If the user does not know the retailer, search the generic phrases for the last 3 months and show sender and date only for the user to pick.
7. **Fields to extract.** Energy: unchanged from `energy-current-plan` step 1. Health: product name and cover type, who is covered, state, premium and frequency, excess, rebate applied, start date. Never the member number or the names of the people.
8. **Fallback.** Hosts without email access (for example the Gemini app when the Workspace app is off, or a plan without connectors) use attach, read-out or type. The skill must not nag: if the user declines the email route, do not ask again in that conversation.
9. **Insurance later, ranked by fit.** Home and contents, car and travel are deferred (rule 5). If a legal view allows them, the order by how often the document is emailed and how structured it is: car (renewal notice, sum insured and excess), home and contents (certificate of currency), pet, then life and income protection (low email use, more advice-heavy, do not include). Mortgage rate letters could feed the home loan skill but are credit-regulated; they wait too.

## Risks / Trade-offs

- **Email connectors can write.** Claude's support page and the Outlook app list send and move actions. The skill states "read only; do not send, reply, move or label" but cannot enforce it; the host's own approval prompt is the control. Mention it in the confirmation line.
- **Mailbox content is sensitive.** The host reads and may retain it under its own policy (Anthropic says connector data is not used for training; others differ). Our privacy page says we never receive it; we should not make promises about the host.
- **Extraction errors** (wrong message, a rounded or promotional figure). Mitigated by naming the message and confirming figures.
- **Skills are not guaranteed to load** in every host, and ChatGPT and Gemini skill support differs (`docs/listing`), so the same text is also placed in the server instructions where `energy-start` already is.
- **Directory review.** The text must not look like we ask for mailbox access. Wording says "your assistant can look in your email if you have connected it", never "connect your email to Ask Righto".

## Decisions added 2 Dec 2026

10. **Where the offer goes.** At the invoice step of `energy-current-plan` (Iven). `energy-start` still asks home or business and postcode first and then routes; it does not mention email.
11. **Distributor usage files.** `energy-readings` gets the same step. Search phrases: sender or subject containing the distributor name (Ausgrid, Endeavour Energy, Essential Energy, Energex, Ergon, Evoenergy, AusNet, CitiPower, Powercor, United Energy, Jemena, SA Power Networks, TasNetworks) or the retailer, with "interval data", "meter data", "NEM12", "usage data", "consumption data", "your data request"; attachment types csv, zip. The file can be large: Claude's Gmail doc says attachments up to about 12 MB and needs code execution on; PDF and CSV support in ChatGPT and Gemini is untested. A zipped file the host cannot open goes to the fallback (ask the user to save it and attach, or request a CSV). The NMI inside the file is never repeated or sent to a tool other than as part of the file text the existing tools already take unchanged.
12. **Timing.** Distributor data takes up to about 10 business days, so the email may not exist yet. The step says so and offers the benchmark or invoice route meanwhile, then returns to the readings route if the user comes back.

## Guesses on the open items (for Iven's testing)

- **Claude plan availability:** assume Gmail needs a paid plan or Team/Enterprise with owner enablement (the stricter reading); the user text says "if you have the Gmail connector" and does not name plans.
- **ChatGPT:** assume Outlook works for personal Microsoft accounts and Gmail only where the plan offers it; user text names the connector, not the plan.
- **PDF and CSV attachments:** assume Claude reads both (documented), ChatGPT and Gemini read PDF attachments but may not open zips; test results go in `docs/email-lookup.md`.
- **"Free" in the offer:** not said.
- **Where to click:** Claude Customize > Connectors; Gemini Customize > Connectors or accept the connect prompt; ChatGPT the app's Connected accounts.

## Open Questions

- Iven will connect Claude to a test email and trial: a redacted energy bill, a health renewal notice and a distributor NEM12 email. Gemini and ChatGPT trials still need accounts.
- Re-check the host help pages before user-facing "where to click" text ships (they change and the Claude pages disagree).
