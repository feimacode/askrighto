# Design

## The principle

**Answer first, refine after.** A tool or skill produces a useful result from whatever the person has said, says in plain words what it rests on and what it left open, and then offers one or two questions that would make it more accurate. It never blocks on a form, never invents an input, and never hides that a result is partial.

Three rules keep it inside the project rules:

1. **No invented figures (rule 1).** An assumption is a named default or a range that comes from stored rules or a tool result (for example the rebate under every income tier, an AER benchmark for a stated household size). The assumption is shown with the result. A fact the host reads from an official page is still labelled as read by the host.
2. **Some questions are real stops.** These stay: privacy limits (no names, NMI, member numbers, medical conditions, income for credit), refusals (no advice, approval, "will I get in"), and a status that changes which tools apply (domestic or international student; home or business energy). Each is asked once, in a single plain sentence, and only when it decides which tool or data applies.
3. **Ask in order of impact, two at a time at most.** Never a list of five.

## Review of the other sectors (29 Nov 2026, from `origin/main`)

| Sector | Where the bar is | Proposed change |
|---|---|---|
| Health cover | Intake of five facts before a search; two calculators refused without inputs | Done in section 1 of the tasks |
| Energy | `energy-start`: "ask for the latest invoice before any tool call"; open questions get no plan or figure until the invoice; postcode, fuel, distributor and home or business asked in turn; `energy-compare` offers `typical` usage only if there is no bill and the person agrees | **Decided by Iven (29 Nov 2026): still ask for the invoice first**, but as a choice of routes: (a) the latest invoice (accurate), (b) **no invoice: use the AER benchmark** after one question (how many people live there), labelled typical and not their own, or (c) **other**: interval readings, a named current plan, or the published rates of named plans with no usage (`energy-readings`, `energy-current-plan`, `energy-plan-rates`). Home or business and the postcode are asked in one line and `search_energy_plans` runs at once. "Never assume usage" stays. `add-energy-invoice-first` is kept, not reversed |
| Domestic courses | `domestic-course-research`: status then state asked before the first search | Search the CRICOS index first with what is given. Ask the state only when the question reaches admissions (scaling, dates, preferences, prerequisites), and give the four states' admissions pages together if the state is unknown. Ask domestic or international only when it is unclear and the answer would change the tools |
| International courses | `intl-course-finder` asks the status, then "what do you want" before searching | If the first message names a topic or provider, search at once (several terms, as the skill already says). Offer refinements after: level, state, duration, a fee ceiling |
| Subject prerequisites | `subject-prerequisite-check` needs the course, the state and the subjects | These three are the question, so they are not removed. Where the student has named a course but no subjects, show the course's prerequisite lines as the page words them first, then ask for the subjects |
| Home loans | `home-loan-comparison` step 1 asks purpose, repayment type, rate type and term, LVR and features before reading any lender | **Decided by Iven (29 Nov 2026): use the facts from the lender.** Read the lender's published rates through the proxy tools at once, quote them exactly with link and fetch time, state any default used to narrow (owner-occupier, principal and interest, variable) and offer the other cases, then ask which apply. Repayments: ask only the loan amount and term; use a rate the person gave or one the lender published. Refusals on approval, borrowing capacity and switching stay |
| Careers | `find_occupations` then outlook; asks which occupation only when several match | Already close. Show the top matches' outlook with the match list so the person can say which is theirs, instead of asking first |

## Result shape

The health cover pattern (an `assumptions` line on a result, the host passes it on in plain words) is the template. For the other verticals, results that rest on a default or a missing input carry the same line, and the host instructions for each vertical carry the same paragraph ("Answer first, refine after"). Energy already returns `nextSteps` and "More accurate comparison" notes; those stay and are the energy equivalent.

## Evals

For each vertical add a vague first-message prompt (for example "I'm in Victoria, what are my options?" or "show me some home loan rates") with mechanical checks: the first reply calls a search tool, makes no more than two questions, says what it assumed, and invites more detail. Existing refusal prompts are unchanged.

## Risks

- A partial answer can look like a recommendation. The "never best, never should" wording stays in every skill, and an answer built on an assumption names it.
- Energy keeps invoice-first as the first offer; the no-invoice route only adds a benchmark option, so the earlier decision is kept.
