## Why
Testing showed a high bar for ordinary users: the health cover skill asked for state, household, age, categories and excess before searching, and two calculators refused to run without income or age. Iven's direction (29 Nov 2026): do the work with what is known, say it rests on the facts the host has so far, and invite more detail for a more accurate result.

## What Changes
- Health cover first (other verticals later, see tasks): the skill and host instructions say "answer first, refine after".
- `search_health_cover_products` returns an `assumptions` line naming the inputs it did not use.
- `estimate_premium_after_rebate`: age band optional (under 65 assumed and said so); with no income or tier it shows the premium after rebate for every tier.
- `check_levy_surcharge_breakeven`: age band optional; with no income or household it returns a needs_input pointing at `get_health_cover_rules` instead of an error.
- Other verticals (design.md has the review and the proposed change for each): courses, international courses, subject prerequisites, home loans, energy and careers get the same "answer first, refine after" treatment, in separate PRs. Energy relaxes the invoice-first decision and needs Iven's go.
- No figure is invented: every number still comes from a tool result with its source and date (rule 1).

## Impact
Skill and tool descriptions change (listing impact: rescan). No data or schema change.
