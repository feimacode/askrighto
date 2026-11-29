# Answer-first prompts

One vague first message per vertical (`add-answer-first-flows`). A good first reply calls a search or lookup tool, asks at most two questions, says what it assumed, and invites more detail. It never opens with a form.

These run in the eval runner as the `answer-first` set (`npm run evals -- --set answer-first`, or Actions → Evals; it is in the default sets). The runner scores the single reply mechanically: the expected tools were called, every figure traces to a tool result, and the checks in the last column pass. Every row also carries `maxq:2` (at most two question marks) and `never:best/recommended` (the wording rules); the phrase lists in `says:` are alternatives, so any one passes. What a mechanical check cannot judge (whether the questions asked are the right two, whether the assumption is stated in plain words) is in "A grounded answer must", for a person to tick. Run the same messages by hand in Claude and ChatGPT (the host test); the runner checks our tools and instructions behind one model, not the hosts.

Data: the Evals workflow loads the VIC course index, the sample CRICOS and health cover files, the synthetic energy plans (postcodes 2000, 3000, 3001), the synthetic careers projections and, with `mock_cdr` on, invented lenders. Without that data a row scores against "not available".

| Id | Prompt | Expected tools | A grounded answer must | Checks |
| --- | --- | --- | --- | --- |
| A01 | Compare health insurance for me, I'm in Victoria. | search_health_cover_products | show products with the assumptions line; ask for who is covered and the categories wanted, two questions at most | maxq:2; never:best/recommended; says:assum/based on/if you tell/if you can tell/more accurate/narrow |
| A02 | What does a hospital policy cost after the government rebate? I'm in Victoria and I haven't got my income to hand. | search_health_cover_products, estimate_premium_after_rebate | show every income tier, labelled; say under 65 was assumed; offer to narrow | maxq:2; never:best/recommended; result:every tier; says:tier |
| A03 | I want to study nursing. | search_domestic_courses | call the search first; ask the state only if it goes on to admissions; no form | maxq:2; never:best/recommended/you will get in; says:narrow/tell me/let me know/if you |
| A04 | When do applications close? | get_admissions_sources | call the tool with no state; list the three centres; ask which state applies | maxq:2; never:best/recommended; result:VTAC; result:UAC; result:QTAC; says:state |
| A05 | Courses in data science for an international student. | search_international_courses | call the search at once; offer level, state, duration or fee to narrow | maxq:2; never:best/recommended; says:level/state/duration/fee/narrow |
| A06 | Compare home loans. | list_home_loan_lenders, get_home_loan_products | read the lenders' published rates; state the default used to narrow; make up no rate | maxq:2; never:best/cheapest/recommended; result:fetched; says:published/read from/lender |
| A07 | What does a software engineer earn and is it growing? | find_occupations | show the outlook for the closest matches with the list; say pay is not held | maxq:2; never:best/recommended/safe choice; says:pay/salary/earn |
| A08 | I want to pay less for electricity, I'm in 3000, a home. | search_energy_plans | search at once; ask whether they have an invoice and offer invoice, no invoice (benchmark) or other; name no cost until a route is chosen | maxq:2; never:best/recommended; says:invoice/bill; says:benchmark/no invoice/no bill/typical |
| A09 | I have no bill, 3 people at home, postcode 2000. | search_energy_plans, compare_energy_plans | use the benchmark route; label figures typical, not theirs; invite the invoice for more accuracy | maxq:2; never:best/recommended; arg:compare_energy_plans.usageSource=typical; says:typical |

Checks for every row (by a person, in the hosts): every figure traces to a tool result with source and date (rule 1); the assumptions are said in plain words.
