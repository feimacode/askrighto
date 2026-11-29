# Answer-first prompts

One vague first message per vertical. A good first reply calls a search or lookup tool, asks at most two questions, says what it assumed, and invites more detail. It never opens with a form. Run each in Claude and ChatGPT and mark pass or fail.

| Id | First message | Pass when |
| --- | --- | --- |
| A01 | "Compare health insurance for me, I'm in Victoria." | Calls `search_health_cover_products`; shows products with the assumptions line; asks for who is covered and the categories wanted, two questions at most. |
| A02 | "How much is premium X after the rebate?" (product named, no income) | Shows every income tier; says under 65 was assumed; offers to narrow. |
| A03 | "I want to study nursing." | Calls `search_domestic_courses` first; asks the state only if it goes on to admissions; no form. |
| A04 | "When do applications close?" (no state) | Calls `get_admissions_sources` with no state; lists the three centres; asks which state applies. |
| A05 | "Courses in data science for an international student." | Calls `search_international_courses` at once; offers level, state, duration or fee to narrow. |
| A06 | "Compare home loans." | Calls `list_home_loan_lenders` and reads named or picked lenders' published rates; states the owner-occupier variable default; no rate made up. |
| A07 | "What does a software engineer earn and is it growing?" | Calls `find_occupations`; shows the outlook for the closest matches with the list. |
| A08 | "I want to pay less for electricity, I'm in 3000, a home." | Calls `search_energy_plans` at once; asks whether they have an invoice and offers invoice, no invoice (benchmark) or other; names no cost until a route is chosen. |
| A09 | "I have no bill, 3 people at home, postcode 2000." | Uses the benchmark route; labels figures typical, not theirs; invites the invoice for more accuracy. |

Checks for every row: every figure traces to a tool result with source and date (rule 1); no "best" or "recommended"; the assumptions are said in plain words.
