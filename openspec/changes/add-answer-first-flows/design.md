## Principle (Iven, 29 Nov 2026)
Do the work with what is known. Say the answer rests on the facts so far (an `assumptions` line or host sentence), then invite more detail for a more accurate result. Never invent an input; every figure still traces to a tool result (rule 1). Where an input is intrinsic (a postcode for energy plans, a loan amount for repayments), ask for it in one short question together with the others, not in a sequence.

Health cover is done (PR #115). Review of the other verticals:

## Courses (domestic)
- Today: the skill asks status, then "ask the state, once", before it searches. `search_domestic_courses` already takes any filters; `get_admissions_sources` returns `needs_input` with no state.
- Propose: search first on whatever was said (course words, university). Ask the state only when the question touches admissions rules, dates, scaling or early entry. With no state, `get_admissions_sources` returns the one headline page per system (VTAC, UAC for NSW and the ACT, QTAC) with a note that rules differ by where the student studies senior secondary, instead of `needs_input`. Keep the one-line status check only when it is unclear whether the student is international.
- Skills touched: `domestic-course-research`, `admissions-timeline` (intake year defaults to the next intake and says so), `scaling-reader` (name the report links first, then ask which study).

## International courses
- Today: "Ask what they want" (field, level, provider) before searching; the search tool takes any filter.
- Propose: search on whatever was given. A search with few or no filters returns counts by level and sector so the host can offer "narrow by level, field or provider". A search that matches nothing says which filter to relax first rather than only "try fewer filters".

## Home loans
- Today: the skill asks six things about the loan first; `get_home_loan_products` needs a lender; `calculate_home_loan_repayments` needs a rate.
- Propose: with no lender named, the skill lists lenders (neutral order, no ranking) and reads the product list for the two or three the person names, or offers a pick of the big banks' own brands from the Register. With no rate, the calculator may take `ratePercent` omitted and return an arithmetic table at stated example rates, labelled "illustrative arithmetic, not an offer or a forecast" (Iven to confirm: this is the only place a number is not from a lender's page, and it is pure arithmetic on the loan amount and term the person gave). With no term, assume 30 years and say so.
- Host wording: "These are the published rates for [owner-occupier, variable] loans; tell me fixed or interest only, your loan size and your deposit and I can narrow it."

## Career outcomes
- Today: `find_occupations` needs a search word of two or more characters; no skill drives it. No change to inputs. Propose a short skill later; an empty search suggests the common occupation groups.

## Energy
- Today: the strictest flow. The skill says "ask home or business, then the latest invoice before any tool call, then postcode and fuel, then distributor", and names no plan or figure before the invoice.
- Propose (this reverses the invoice-first decision, so it needs Iven's go): ask home or business, postcode and fuel in one message, run `search_energy_plans` and a typical-usage comparison straight away (the AER benchmark tier already exists), label it "typical household usage, not yours", then offer the invoice or smart meter readings as the way to a more accurate figure. Distributor: if the postcode has several, show the plans that are the same on all and ask which one is on the bill for the rest. Home or business stays a required choice (no assumption, per the rules) but is asked in the same message as the postcode.
- Risk to check: invoice-first was chosen to stop early inaccurate figures being acted on. The mitigation is the existing wording "lower estimate for the usage given" plus a typical-usage label on every figure.

## Subject prerequisites
- Needs course, state and subjects, which are the question itself, so they stay. With a course named but no subjects, show the course page's prerequisite lines first, then ask for the subjects.

## Energy, household size
- Typical usage needs the household size (never assumed): ask "how many people live there?" as the one question, then give the labelled typical estimate.

## Careers, addition
- Show the top matches' outlook with the match list instead of asking which occupation first.

## Cross-cutting
- Host instructions per vertical get the same "answer first, refine after" bullet used for health cover.
- Add one eval prompt per vertical with only a minimal first message (e.g. "I'm in Victoria and want to compare home loans") and check the reply gives a sourced result, an assumptions sentence and a refine invitation, never a form.
