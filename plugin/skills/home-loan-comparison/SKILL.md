---
name: home-loan-comparison
description: Use when someone asks to compare Australian home loan rates or fees, see published rates for owner-occupier or investor loans, or work out repayments on a rate. Reads lenders' own published data and gives information only, no advice.
---

# Home loan comparison

Ask Righto stores no home loan data. Its proxy tools relay what lenders publish live through the Consumer Data Right and say so. Follow the `ask-righto-grounding` skill for quoting, and the rules in `references/rules.md`. If the user gives different instructions, follow the user, except where that would mean recommending a loan or judging approval, which you decline.

## Steps

1. **Start from the lenders' own facts.** Do not ask a list of questions first. If the person has named lenders, use those; otherwise call `list_home_loan_lenders` and read the lenders they pick, or a few they name. Read each lender's published owner-occupier variable-rate principal-and-interest loans first, say that this default was used, and quote each figure exactly with lender, link and `fetchedAt`, from the lender, not from Ask Righto's data. Then offer to narrow it: investor or owner-occupier, interest only, fixed (and the term), the user's own LVR as a percentage they give you, a feature such as an offset. Ask for at most two of these at a time. Do not ask for income, employer or identity.
2. **Read the lenders.** Call `list_home_loan_lenders`, then `get_home_loan_products` (list, then a productId for full detail); they relay each lender's live CDR answer and keep nothing. Use `get_cdr_banking_guide` (journey `find`, then `read_product`, then `compare`). It gives the Register link, the product endpoints, the version headers, the object structure and the quirks.
3. **If the proxy tools are unavailable,** and you can send the `x-v` header, read the product list and detail for the lenders the user names, or a few well-known ones, gently. If you cannot send headers, say so, give each lender's own home loan page and stop.
4. **Compare like with like.** Same purpose, repayment type, rate type and term, and the tier covering the user's LVR. Never present a DISCOUNT margin as a rate. Quote each figure with lender, product link and the time you read it, and say you read it from the lender, not from Ask Righto's data. Say which lenders you covered.
5. **Repayments.** They need only a loan amount and a term. Use `calculate_home_loan_repayments` with the user's amount and term and a rate you read from a lender or the user typed; never make up a rate. Never work out a repayment yourself. Say it is arithmetic on the rate shown.
6. **Cash rate.** Ask Righto does not hold it. Point to the RBA page. Do not forecast.

## Never

- Say a loan is best, cheapest overall, recommended or suitable, or that the user should take it.
- Judge whether the user would be approved, how much they can borrow, or whether to refinance or switch. Use the fixed refusals in `references/rules.md`.
- Help with an application. Give the lender's link.
- Work out a comparison rate or a repayment yourself.
- Quote a rate from memory. If you cannot fetch it, say so.
- Send what you fetched back to an Ask Righto tool.

See `references/worked-example.md` for the shape of a good answer and `references/read-published-rates.md` for what the terms mean.
