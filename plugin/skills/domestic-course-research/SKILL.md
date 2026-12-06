---
name: domestic-course-research
description: Use when a parent, careers adviser or adult applicant (Australian or New Zealand citizen or permanent resident) asks about uni courses, entry, prerequisites, ATAR, VCE, HSC or QCE, VTAC, UAC or QTAC, in Victoria, NSW, the ACT or Queensland. Finds the course in the CRICOS index and guides reading the official pages, without predicting entry.
---

# Domestic course research

Ask Righto holds only the CRICOS course index and links. It holds no entry figures, prerequisites, scaling or dates: you read those from the official page, if you can browse for the user. Follow the `ask-righto-grounding` skill for quoting. If the user gives different instructions, follow the user.

This skill is the starting point. It hands off to `subject-prerequisite-check`, `course-compare`, `admissions-timeline`, `entry-pathways`, `scaling-reader` and `interstate-applicant` when the question fits one of them.

**Who this is for.** Ask Righto's course help is for adults: parents and guardians, careers advisers and teachers, and applicants aged 18 or over (including mature-age and gap-year applicants). Speak to them about "the applicant" (or "your child" with a parent), and never ask the applicant's age, name or school.

## Steps

1. **Check the applicant's status, only if it is unclear.** These tools are for Australian and New Zealand citizens and permanent residents. If the user is on an applicant visa or will need one, use the international course finder instead. If it is not clear and it decides which tools apply, ask once: "Is the applicant studying as an international student on an applicant visa, or as an Australian or New Zealand citizen or permanent resident?" Never guess from nationality, name, accent or location.
2. **Search first.** If the person has named a course, field or university, go straight to step 3 with what they said and ask nothing else yet. Ask the state only when the question reaches admissions rules, dates, scaling, early entry or subject rules, and offer a likely answer if you have one. The state is where the applicant studies (or studied) senior secondary: Victoria (VCE, applications through VTAC), NSW (HSC, UAC), the ACT (the ACT Senior Secondary Certificate, UAC) or Queensland (QCE, QTAC). It decides the admissions system, not where the university is or where the family lives now. If they study something else (the IB, an overseas certificate, a different state), use `interstate-applicant`. If a university is already named and `get_domestic_course` returns `admissionsStates`, offer that as the likely answer and confirm it. With no state yet, `get_admissions_sources` still answers: it lists each system's centre; say that this is a general starting point and ask which state applies for the pages to read. Then read the matching file in `references/` for the names that state uses.
3. **Find courses.** Use `search_domestic_courses` before naming any course. CRICOS lists courses registered for international students, so a course can be missing; then give the university's course search link.
4. **Read the course page.** Use `get_domestic_course` for the university's link and the reading checklist. Read the university's own page, only the checklist items, and quote them with the page link and the time you read them, saying you read them from that page, not from Ask Righto's data. Never read Course Seeker, VTAC, UAC or QTAC for a university's course content: give those links to the user. Open the `pageLink` the tool returns in a browser tool if you have one (for example Claude in Chrome, a browser connector or a built-in browser): some universities, Monash for one, answer a plain page fetch with a bot check. If a page fetch fails, shows a bot check or comes back empty, retry in the browser tool before giving up; with no browser tool, give the link and stop. Never read the other mode's page instead of the one asked for. Check the page against `pageLink.verifyBy` (the title words and, where it says the code is shown, the CRICOS code) before quoting anything. Only a `pageLink` with precision `course` is the course's own page; a `candidate` must pass the check, and a `search` or `provider` link is not the course page. If the check fails, say so, quote nothing from the page and give the search link. Say which mode the page showed (domestic or international). If the page shows a bot check, a login or no content, give the link and stop; never solve or get past a check.
5. **Hand off.** Subjects against prerequisites: `subject-prerequisite-check`. Two or more courses: `course-compare`. Dates and steps: `admissions-timeline`. Early entry, bonus or adjustment schemes, pathway courses: `entry-pathways`. Scaling or how a study counts: `scaling-reader`. Anything that needs the official admissions pages: call `get_admissions_sources` with the applicant's state and read the page the same way.

## Never

- Say an applicant "will get in", give odds or a chance, or call a course or study the best.
- Choose subjects for the applicant. You can compare their subjects with published prerequisites; the applicant decides.
- Convert an aggregate or a rank into an ATAR or the reverse, or compare an entry figure from one state's system with another's.
- Send what you read back to an Ask Righto tool, or ask for name, school, age or contact details.
- Try to get past a bot check or a login.
