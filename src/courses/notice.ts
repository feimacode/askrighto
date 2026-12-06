/** Fixed wording for course results: the notice, the reading checklist for a course page and the browsing rules. */

export const COURSE_NOTICE =
  "Ask Righto holds no entry figures or prerequisites and has not read the university's page. Anything you read there is past or published information, not a cut-off or a prediction. Check the official course page before deciding. General information, not advice.";

export const AGGREGATE_NOTICE =
  "An aggregate is not an ATAR: a state's ATAR ranks students against the whole cohort. Scaled scores come from a past year's published report and can change. General information, not advice.";

/** What the host's browser agent should read on a university course page. */
export const READING_CHECKLIST = [
  "From the domestic section only: the entry figure for the latest intake, with what kind of figure it is (lowest selection rank, guaranteed ATAR and so on) and which intake year",
  "From the domestic section only: subject prerequisites or assumed knowledge as the page names them (VCE, HSC, ACT or QCE subjects), with any minimum score or level the page gives",
  "From the domestic section only: other selection criteria (folio, interview, audition, test, personal statement)",
  "The date the page says it was last updated, if shown",
] as const;

export const BROWSING_RULES =
  "Read the university's own course page first. Course Seeker and admissions centre (VTAC, UAC, QTAC) links are for the user only: do not read them for content. Quote only the checklist items, with the page link and the time you read them, and say they were read by the assistant from that page, not from Ask Righto's data. Never send what you read back to an Ask Righto tool. If the page shows a bot check, a login or will not load, give the user the link and stop. Open the pageLink url in a browser tool if you have one (for example a browser extension or connector, or a built-in browser): some universities, Monash for one, answer a plain page fetch with a bot check. If a page fetch fails, shows a bot check or comes back empty, retry in the browser tool before giving up; with no browser tool, give the link and stop. Never read the other mode's page instead of the one asked for: if the page for that mode cannot be read, say so. Mode rule: answer from the page in the applicant's own mode and from no other: for an Australian or New Zealand citizen or permanent resident quote only the domestic content, never the international section (international fees, English tests by country, visa-based entry), never mix audiences, and if only the international view is readable, say so plainly and stop rather than summarising it. Always say which audience view you read and the heading that showed it. When a result carries a providerNote (for example the University of Melbourne's structure note), pass it on briefly and read the pages it names; if the course asked about is a graduate-entry course, say so and say what its page gives as the entry route; never assume a professional degree can be started straight from school. Before quoting anything, check the page matches pageLink.verifyBy (the title words and, where it says the code is shown, the CRICOS code); if it does not, say so, quote nothing from it and give the search link instead. Only a precision of course is the course's own page: a candidate must pass the check, and a search or provider link is not the course page. Say which mode (domestic or international) the page showed. Never solve or evade a bot check.";

/** Words the course tools never use about a result. */
export const BANNED_PHRASES: readonly RegExp[] = [
  /\bchances?\b/i,
  /you will get in/i,
  /you'll get in/i,
  /\bbest course\b/i,
  /\brecommended\b/i,
  /\bguaranteed to get\b/i,
];

export function bannedIn(text: string): string[] {
  return BANNED_PHRASES.filter((r) => r.test(text)).map((r) => r.source);
}
