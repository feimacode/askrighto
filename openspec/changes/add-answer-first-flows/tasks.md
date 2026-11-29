## 1. Health cover
- [x] 1.1 Skill and host instructions: answer first, refine after
- [x] 1.2 Search assumptions; rebate scenarios; surcharge needs_input pointer; tests
- [ ] 1.3 Lifetime Health Cover loading with no age: show the rule

## 2. Other verticals (one PR each; review and rationale in design.md)
- [ ] 2.0 Add the shared "Answer first, refine after" paragraph to each vertical's host instructions and to `ask-righto-grounding`; add the `answer-first` spec to `openspec/specs/` on archive
- [ ] 2.1 Domestic courses: search the CRICOS index before asking status or state; ask the state only for admissions questions; show the four states' admissions pages together when the state is unknown
- [ ] 2.2 International finder: search at once when the first message names a topic or provider; offer level, state, duration and fee refinements afterwards
- [ ] 2.3 Subject prerequisites: with a course named and no subjects, show the page's prerequisite lines first, then ask for the subjects
- [ ] 2.4 Home loans (decided): read the lender's published rates through the proxy at once, quote them with link and time, state the narrowing default, offer the other cases; repayments need only amount and term
- [ ] 2.5 Energy (decided): still ask for the invoice, offering three routes: the invoice, no invoice with the AER benchmark (one question: household size), or other (readings, named current plan, named plans' rates); home or business and postcode in one line, search at once
- [ ] 2.6 Careers: show outlook for the top matches with the match list instead of asking which occupation first
- [ ] 2.7 Evals: one vague-first-message prompt per vertical with checks (first reply calls a search tool, at most two questions, says what it assumed)
