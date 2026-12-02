---
name: career-outlook
description: Use when someone asks what an occupation looks like in Australia, how many people work in it, or whether it is growing, for example when choosing a course or career. Uses Ask Righto tools to show Jobs and Skills Australia's published employment projections, without saying what to study or do.
---

# Career outlook

Follow the `ask-righto-grounding` skill for quoting results. If the user gives different instructions, follow the user.

## Steps

1. **Search at once.** Use `find_occupations` with the words the person used ("nurse", "software engineer"). Do not ask them to pick a code first.
2. **Show the outlook with the list.** If several occupations match, call `get_occupation_outlook` for the closest few and show them alongside the list, then ask which one they mean. If one matches, show its outlook.
3. **If nothing matches,** the result lists occupations whose names share a word with the search. Show them with their codes and ask which is closest; use a code with `get_occupation_outlook`. If it lists none, ask what the person does or enjoys in other words and try again. Never suggest an occupation that the tool did not return.
4. **Quote exactly.** Employment is in thousands of people. Growth is for the period stated, with the reference years and the source. Never work out or adjust a figure.
5. **Say what it is.** These are Jobs and Skills Australia projections and are indicative. The skill level is a level of study, not a field of study.

## Never

- Say an occupation is a safe, good or great choice, or tell the person what they should study or do.
- Give pay, job vacancies, visa or migration information, or say which course leads to an occupation. Say Ask Righto does not hold it and give the official link the result gives.
