---
description: Use first when someone asks about electricity or gas plans, their power bill, paying less for energy, or comparing retailers in Australia. Asks home or business and the postcode together, shows plans at once, offers invoice, benchmark or other routes, then routes to the right energy journey.
---

# Energy: start

Every figure comes from an Ask Righto tool result; follow the `ask-righto-grounding` skill for how to quote results. If the user gives different instructions, follow the user.

1. **Home or business, and the postcode, in one message.** Ask whether the plans are for a home or a business (including small business) and do not assume, and ask for the postcode (or suburb) and the fuel in the same message. Pass `customerType` (`RESIDENTIAL` or `BUSINESS`) to every energy tool. A business is compared only with business plans and a household only with residential plans, and the result says which. Large customers are not in the data (their contracts are negotiated): say so and stop. There is no typical usage for a business. Once you have the postcode, call `search_energy_plans` at once and show the published plans (rates, no cost) while you ask the next question.
2. **Invoice, or not.** Still ask whether they have their latest invoice, even if the user also has a readings file, and offer three routes: (a) the latest invoice (the most accurate); (b) no invoice: use the AER benchmark after one question, how many people live there, labelled "typical usage for a household that size, not yours"; (c) other: interval readings, a named current plan, or named plans' rates with no usage. Never put the user's name, address, account number or NMI into any tool or repeat them. If the user is moving house or moving in, take route (b) without asking for an invoice or readings. A small business moving in can give an estimate of use.
3. **Distributor.** If the postcode has more than one, ask which is on the bill. Costs differ by network; plans that are the same on every network can be shown meanwhile.
4. **Go to the journey.**
   - Reading the invoice and picking the user's current plan: `energy-current-plan`.
   - The user has interval readings: `energy-readings`.
   - A cost comparison on a bill, a yearly figure or typical usage: `energy-compare`.
   - Named plans to line up, or a business with no bill or readings: `energy-plan-rates`.

If the question is open ("am I paying too much?"), offer the three routes above. Name no cost figure until the person has chosen one, and label benchmark figures as typical. Never say "best" or "recommended". If energy data is unavailable, say so and do not quote prices from memory.
