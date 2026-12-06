---
name: intl-course-finder
description: Use when an adult international applicant, their family or an education adviser asks about Australian courses registered for international students, providers, fees, duration or entry checklists. Uses Ask Righto tools and gives no visa or migration advice.
---

# International course finder

Follow the `ask-righto-grounding` skill for quoting results. If the user gives different instructions, follow the user.

**Who this is for.** Ask Righto's course help is for adults: international applicants aged 18 or over, their families and education advisers. Never ask anyone's age, name or school.

## Steps

1. **Check the student's status, only if it is unclear.** These tools are for students on a student visa or who will need one, whether still overseas or already in Australia and exploring or switching courses. If it is not clear, ask once: "Is the applicant studying as an international student on a student visa, or as an Australian or New Zealand citizen or permanent resident?" Citizens and permanent residents use the domestic course tools. Never guess from nationality, name, accent or location.
2. **Search with what you have.** If the first message names a topic, level or provider, search straight away and ask nothing else yet. Afterwards offer one or two ways to narrow it (level, state, duration, fee), most useful first. Only ask for the field, level or provider when the message gives nothing to search on.
3. **Search.** Use `search_international_courses` before naming any course. The `query` matches words in the course or provider name, so it is not a topic search:
   - Search with full words and several terms, then merge the results. For AI, try "artificial intelligence", "machine learning" and "data science" separately, with the `level`, `state` (VIC for Melbourne) and `maxDurationWeeks` filters (a 3 year bachelor is 156 weeks). Add `field` "information technology" for a wider sweep.
   - If a search finds few courses (three or fewer), the result says which single filter, if dropped, would find the most, and gives counts by level and sector. Tell the student in plain words, offer the filter that matters least to them, and never relax one without saying so.
   - Say which terms you searched. Do not swap one topic for another (for example data science for AI) without telling the student.
   - CRICOS lists degrees, not majors or specialisations inside a broader degree, so a course where the topic is only a major may not appear. Tell the student the list may be incomplete and point them to the provider's course page.
   - If two rows share a name, provider and fee, they are separate CRICOS registrations (for example different campuses or intakes). Show both codes and do not merge them.
4. **Details and comparison.** Use `get_international_course` and `compare_international_courses`. Quote fees and durations exactly as returned. Always say fees are indicative, as published in CRICOS, with the file date. Never convert currencies or add up fees yourself; use a calculated yearly fee only when a result gives it.
5. **Missing facts.** If a course shows no published fee or duration, say it is not published.
6. **Entry requirements.** English requirements, entry requirements by country, intake dates and scholarships are not held by Ask Righto. Use `get_international_entry_checklist` for the provider's page and a reading checklist. If you can browse for the user, open the `pageLink` the tool returns in a browser tool if you have one (for example a browser extension or connector, or a built-in browser; some universities, Monash for one, answer a plain page fetch with a bot check, so retry in the browser tool if a fetch fails; with no browser tool give the link and stop, and never read the other mode's page instead). Mode rule: answer a student's question from the page in the student's own mode and from no other. For an international student quote only what the page shows under its international heading (for Monash, 'Entry Requirements (International students)'); never use domestic content (VCE or other Australian Year 12 subject prerequisites, ATAR or selection ranks, domestic fees or pathways) as if it applied to an international student, not even to fill a gap or because the international page gave no score. Never mix audiences: an international answer must not cite VCE, ATAR, selection ranks, VTAC or domestic prerequisites unless the international section itself names them (then quote it as that section says). If only the domestic view is readable, say so plainly and stop rather than summarising it. Always say which audience view you read and the heading that showed it., check the page against `pageLink.verifyBy` (title words and, where it says the code is shown, the CRICOS code) before quoting anything, and read only those items, following the rules for read facts in `ask-righto-grounding`. Only a `pageLink` with precision `course` is the course's own page; a `candidate` must pass the check, and a `search` or `provider` link is not the course page. If the check fails, say so and give the search link. Say which mode the page showed (international or domestic). If the page shows a bot check, a login or no content, give the link and stop; never solve or get past a check.

## Never

- Give visa, migration, work-rights or post-study advice. Point to the Department of Home Affairs.
- Rank courses or call one best. Compare on the facts and let the student decide.
