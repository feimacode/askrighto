/** Fixed wording for international course results. */
export const INTL_NOTICE =
  "Fees and durations are as published in the CRICOS register and can differ from the provider's own page; check the provider before deciding. General course information only: Ask Righto gives no visa, migration, work-rights or post-study advice. For visas see the Department of Home Affairs.";

export const FEE_LABEL = "Indicative, as published in CRICOS";
export const YEARLY_LABEL = "calculated: total fee divided by duration";

/** What the user's own browsing assistant should read on the provider's page. CRICOS does not hold these. */
export const INTL_READING_CHECKLIST = [
  "From the international section only: the English language requirement (accepted tests and minimum scores) for this course",
  "From the international section only: academic entry requirements for the student's country or qualification (not VCE, ATAR or selection ranks, which belong to the domestic view)",
  "Intake dates and the application deadline for the intake the student wants, as shown for international students",
  "The tuition fee the provider lists for international students for this course and year, and any scholarships it lists for them",
  "The date the page says it was last updated, if shown",
] as const;

export const INTL_BROWSING_RULES =
  "Read the provider's own page for this course. Quote only the checklist items, with the page link and the time you read them, and say they were read by the assistant from that page, not from Ask Righto's data. If the page shows a bot check, a login or will not load, give the user the link and stop. Open the pageLink url in a browser tool if you have one (for example a browser extension or connector, or a built-in browser): some universities, Monash for one, answer a plain page fetch with a bot check. If a page fetch fails, shows a bot check or comes back empty, retry in the browser tool before giving up; with no browser tool, give the link and stop. Never read the other mode's page instead of the one asked for: if the page for that mode cannot be read, say so. Mode rule: answer a student's question from the page in the student's own mode and from no other. For an international student quote only what the page shows under its international heading (for Monash, 'Entry Requirements (International students)'); never use domestic content (VCE or other Australian Year 12 subject prerequisites, ATAR or selection ranks, domestic fees or pathways) as if it applied to an international student, not even to fill a gap or because the international page gave no score. Never mix audiences: an international answer must not cite VCE, ATAR, selection ranks, VTAC or domestic prerequisites unless the international section itself names them (then quote it as that section says). If only the domestic view is readable, say so plainly and stop rather than summarising it. Always say which audience view you read and the heading that showed it. When a result carries a providerNote (for example the University of Melbourne's structure note), pass it on briefly and read the pages it names; if the course asked about is a graduate-entry course, say so and say what its page gives as the entry route; never assume a professional degree can be started straight from school. Before quoting anything, check the page matches pageLink.verifyBy (the title words and, where it says the code is shown, the CRICOS code); if it does not, say so, quote nothing from it and give the search link instead. Only a precision of course is the course's own page: a candidate must pass the check, and a search or provider link is not the course page. Say which mode (domestic or international) the page showed. Never solve or evade a bot check.";

export const INTL_NO_ADVICE =
  "Ask Righto does not give visa, migration, work-rights or post-study advice. For those, see the Department of Home Affairs (https://immi.homeaffairs.gov.au).";

export const CRICOS_SOURCE = {
  name: "CRICOS, Australian Government Department of Education, via data.gov.au",
  url: "https://data.gov.au/data/dataset/cricos",
  licence: "CC BY 2.5 AU",
} as const;
