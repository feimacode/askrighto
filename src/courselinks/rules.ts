/**
 * Link rules: turn a row of the link index into a pageLink. Builds links only; nothing here reads a university page.
 * Precision: "course" only for a rule verified against the live site for that provider; a name-derived URL is "candidate";
 * a finder or search URL is "search"; a home page is "provider".
 */
import { getLinkIndex, type LinkIndex } from "./load.js";
import type { Audience, AudienceGuard, LinkFile, LinkRow, Method, PageLink, Precision, VerifyBy } from "./types.js";

/** Dates each rule was last checked on the live site (see docs/research/course-link-experiments-2026-12-04.md). */
export const RULE_CHECKED_ON = {
  monash: "2026-12-04",
  unsw: "2026-12-05",
  uts: "2026-12-05",
  unimelb: "2026-12-06",
  qut: "2026-12-06",
  latrobe: "2026-12-07",
  uq: "2026-12-08",
  rmit: "2026-12-08",
} as const;

const FINDER = {
  monash: "https://www.monash.edu/study/courses/find-a-course",
  unsw: "https://www.unsw.edu.au/study/find-a-degree-or-course",
  uts: "https://www.uts.edu.au/courses",
  unimelb: "https://study.unimelb.edu.au/find",
  qut: "https://www.qut.edu.au/study",
  latrobe: "https://www.latrobe.edu.au/courses",
  uq: "https://study.uq.edu.au/study-options/programs",
  rmit: "https://www.rmit.edu.au/study-with-us/levels-of-study",
} as const;

/** Structure notes handed to the host with a provider's courses. Each is written from the university's own pages and names them with the read date. */
export const PROVIDER_NOTES: Record<string, string> = {
  "00116K":
    "University of Melbourne structure (from its own pages, read 6 Dec 2026): it describes a three-year bachelor's degree first and then graduate study for specialised knowledge (https://study.unimelb.edu.au/study-with-us/the-melbourne-curriculum). Its career-pathway pages show professional routes that begin with an undergraduate degree and continue to a graduate degree: for nursing the Master of Nursing Science, for law the Juris Doctor (after an undergraduate degree in any discipline other than law), and for medicine the four-year Doctor of Medicine (https://study.unimelb.edu.au/find/pathways/). Read that page and the course's own page for what applies. If the course asked about is a graduate-entry course, say so and say what its page gives as the entry route. Never assume a professional degree can be started straight from school.",
};

const DEGREE_START = /^(bachelor|master|graduate|associate|diploma|doctor)\b/i;
const LEVEL_WORDS = new Set(["bachelor", "master", "graduate", "associate", "diploma", "doctor", "of", "and", "in", "the", "for", "honours", "hons", "advanced"]);

/** Words of a course name that a page title should contain (a few distinctive ones). */
export function titleWords(name: string): string[] {
  const words = name
    .replace(/[*#^~]+/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !LEVEL_WORDS.has(w));
  return [...new Set(words)].slice(0, 3);
}

/**
 * A URL slug from the printed name, or undefined when the name cannot give one safely: a double degree ("/", "&"),
 * a bracketed part other than (Hons) or (Honours), or a fragment that is not a full degree name.
 */
export function slugFor(printedName: string): string | undefined {
  let n = printedName.replace(/[*#^~]+/g, "").replace(/\s+/g, " ").trim();
  n = n.replace(/\((hons|honours)\)/gi, " honours ");
  if (/[()/&,;:]/.test(n)) return undefined;
  if (!DEGREE_START.test(n)) return undefined;
  const slug = n
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || undefined;
}

function verify(row: LinkRow, shown: VerifyBy["codeShownOn"]): VerifyBy {
  return {
    titleContains: titleWords(row.name),
    ...(shown === "not shown" ? {} : { cricosCode: row.cricos }),
    codeShownOn: shown,
  };
}

const sourceLine = (f: LinkFile) => `${f.name}'s own ${f.source.edition} ${f.source.name}, read ${f.source.readOn}`;

type Built = Omit<PageLink, "audience" | "answerRule">;

const BROWSER_FIRST =
  "a browser tool if you have one (for example a browser extension or connector, or a built-in browser)";

/** How to open a link that needs a browser. A failed fetch is a reason to try the browser, never a reason to read another page. */
function browserHow(reason: string, audience: Audience): string {
  return `Open this link in ${BROWSER_FIRST}, not a plain page fetch: ${reason}. If a fetch fails, shows a bot check or comes back empty, retry in the browser tool before giving up. With no browser tool, give the user the link and stop. Do not read another page instead (for example the ${audience === "international" ? "domestic" : "international"} version of the same course): if the ${audience} page cannot be read, say so.`;
}

const NEVER_QUOTE: Record<Audience, string[]> = {
  international: ["VCE", "Victorian Certificate of Education", "ATAR", "selection rank", "VTAC", "UAC", "QTAC", "domestic fees", "the domestic students section"],
  domestic: ["the international students section", "international fees", "English tests by country", "visa-based entry", "overseas qualifications"],
};

function audienceGuard(audience: Audience, heading?: string): AudienceGuard {
  return {
    audience,
    mustShow: heading ?? `the page's ${audience} view (its student-type control or heading says ${audience})`,
    neverQuote: NEVER_QUOTE[audience],
  };
}

/** The one sentence that leads a link in the tool text. */
export function audienceLead(l: Pick<PageLink, "audience" | "modeNote">): string {
  const A = l.audience.toUpperCase();
  const other = l.audience === "international" ? "domestic" : "international";
  return `This answer is for ${l.audience === "international" ? "an" : "a"} ${A} applicant. Quote only the page's ${l.audience} section. If the page you opened shows the ${other} view, do not quote any entry requirement from it: say the ${l.audience} view did not load and give the link${l.modeNote ? " with the parameter or control to switch" : ""}.`;
}

const EITHER_HOW =
  "Open this link in a browser tool if you have one, otherwise with one page fetch. If it fails, shows a bot check or comes back empty, give the user the link and stop; never solve or get past a check.";

function monash(row: LinkRow, file: LinkFile, audience: Audience): Built {
  const base = `${FINDER.monash}/${(row.code ?? "").toLowerCase()}`;
  return {
    url: audience === "international" ? `${base}?international=true` : base,
    precision: "course",
    method: "code-redirect",
    checkedOn: RULE_CHECKED_ON.monash,
    verifyBy: verify(row, "handbook page"),
    readWith: "browser",
    audienceGuard: audienceGuard(audience, audience === "international" ? "Entry Requirements (International students)" : "Entry Requirements (Domestic students)"),
    howToRead: browserHow("Monash answers plain page fetches with a bot check, and the international view needs the ?international=true link", audience),
    handbookUrl: `https://handbook.monash.edu/${file.source.edition}/courses/${(row.code ?? "").toUpperCase()}`,
    modeNote:
      audience === "international"
        ? "Monash redirects this link to the course's own page. The page must read 'Entry Requirements (International students)'. Monash does not remember the mode from one page to the next, so keep ?international=true on every Monash course link. The CRICOS code is printed on the handbook page, not on this page."
        : "Monash redirects this link to the course's own page, which opens in domestic mode (the default seen; whether it depends on the visitor's location is unverified). The page must read 'Entry Requirements (Domestic students)'. The CRICOS code is printed on the handbook page, not on this page.",
    source: sourceLine(file),
  };
}

function unsw(row: LinkRow, file: LinkFile, audience: Audience): Built {
  const slug = slugFor(row.name);
  const level = /^(master|graduate|doctor)/i.test(row.name) ? "postgraduate" : "undergraduate";
  if (!slug) return searchBuilt(row, FINDER.unsw, audience);
  return {
    url: `https://www.unsw.edu.au/study/${level}/${slug}`,
    precision: "candidate",
    method: "name-slug",
    checkedOn: RULE_CHECKED_ON.unsw,
    verifyBy: verify(row, "course page"),
    readWith: "browser",
    audienceGuard: audienceGuard(audience),
    howToRead: browserHow("the domestic or international view is a control on the page, which a plain fetch cannot use", audience),
    modeNote: `A name-derived link: UNSW does not accept a bare program code, so confirm the page shows this CRICOS code and program ${row.code ?? ""} before quoting it; if it does not, say so and give the finder link ${FINDER.unsw}. The page opens in its default mode and the ${audience} mode is a control on the page (kept in the browser, not a URL setting): use it and say which mode you read.`,
    source: sourceLine(file),
  };
}

function uts(row: LinkRow, file: LinkFile, audience: Audience): Built {
  const slug = slugFor(row.name);
  if (!slug) return searchBuilt(row, FINDER.uts, audience);
  return {
    url: `https://www.uts.edu.au/courses/${slug}`,
    precision: "candidate",
    method: "name-slug",
    checkedOn: RULE_CHECKED_ON.uts,
    verifyBy: verify(row, "course page"),
    readWith: "browser",
    audienceGuard: audienceGuard(audience),
    howToRead: browserHow("the domestic or international view is a control on the page, which a plain fetch cannot use", audience),
    modeNote: `A name-derived link: UTS does not accept a bare course code, and a wrong slug opens a 'Course not found' page with a normal 200 status. Confirm the page shows this CRICOS code and course ${row.code ?? ""} before quoting it; otherwise say so and give the finder link ${FINDER.uts}. The page has Domestic Student and International Student buttons near the top (not a URL setting): use the ${audience} one and say which mode you read.`,
    source: sourceLine(file),
  };
}

/** A QUT course slug: brackets and dashes become hyphens, (Hons) becomes honours; a double degree ("/") or "&" gives none. */
export function qutSlug(printedName: string): string | undefined {
  const n = printedName.replace(/[‡~*#^†+]+/g, "").replace(/\((hons|honours)\)/gi, " honours ").replace(/\s+/g, " ").trim();
  if (/[/&;:]/.test(n) || !DEGREE_START.test(n)) return undefined;
  return n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || undefined;
}

function qut(row: LinkRow, file: LinkFile, audience: Audience): Built {
  const slug = qutSlug(row.name);
  if (!slug) return searchBuilt(row, FINDER.qut, audience);
  const verified = row.via === "page";
  return {
    url: `https://www.qut.edu.au/courses/${slug}?${audience}`,
    precision: verified ? "course" : "candidate",
    method: "name-slug",
    checkedOn: RULE_CHECKED_ON.qut,
    verifyBy: {
      titleContains: titleWords(row.name),
      courseCode: row.code ?? "",
      ...(audience === "international" ? { cricosCode: row.cricos } : {}),
      codeShownOn: audience === "international" ? "course page" : "not shown",
    },
    readWith: "browser",
    audienceGuard: audienceGuard(
      audience,
      audience === "international"
        ? "the banner 'You are viewing international students' course information'"
        : "the banner 'You are viewing Australian and New Zealand students' course information'",
    ),
    howToRead: browserHow("QUT answers plain page fetches with a bot check", audience),
    modeNote: `The link ends in ?${audience}, which sets QUT's view; QUT keeps the view for later course pages in the same browser, so keep the parameter on every QUT link and say which banner you read. The international view prints the CRICOS code ${row.cricos}; the course code ${row.code ?? ""} is in the page.${verified ? "" : " The page was not opened for this course, so confirm the title and CRICOS code before quoting it."}`,
    source: verified
      ? `QUT's own ${file.source.edition} ${file.source.name} (course code and CRICOS code), checked against QUT's active courses list; the course page was opened and showed both codes, ${file.source.readOn}`
      : `QUT's own ${file.source.edition} ${file.source.name} (course code and CRICOS code), checked against QUT's active courses list, ${file.source.readOn}`,
  };
}

/** La Trobe course page slug: brackets become hyphen words ("Bachelor of Nursing (Enrolled Nurse Pathway)"); a "/" or "&" gives none. */
export function latrobeSlug(printedName: string): string | undefined {
  const n = printedName.replace(/\s+/g, " ").trim();
  if (/[/&;:]/.test(n) || !DEGREE_START.test(n)) return undefined;
  return n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || undefined;
}

function latrobe(row: LinkRow, file: LinkFile, audience: Audience): Built {
  const year = file.source.edition;
  const handbook = row.code ? `https://handbook.latrobe.edu.au/courses/${year}/${row.code}` : undefined;
  const view = audience === "international" ? "int" : "dom";
  const guard = audienceGuard(
    audience,
    audience === "international"
      ? "the text 'Course information for international students' with the CRICOS code printed (and the 'Selected course campus' control set to the campus you mean)"
      : "the text 'Course information for domestic students'",
  );
  const howToRead = browserHow("La Trobe answers plain page fetches with a bot check, and the student view is set by the part of the address after #", audience);
  const source = `La Trobe University's own handbook page for course ${row.code ?? ""}, which prints the CRICOS code ${row.cricos}, read ${file.source.readOn}`;
  if (row.path) {
    return {
      url: `https://www.latrobe.edu.au/courses/${row.path}#/overview?studentType=${view}&year=${year}`,
      precision: "course",
      method: "name-slug",
      checkedOn: RULE_CHECKED_ON.latrobe,
      verifyBy: {
        titleContains: titleWords(row.name),
        courseCode: row.code ?? "",
        ...(audience === "international" ? { cricosCode: row.cricos } : {}),
        codeShownOn: audience === "international" ? "course page" : "not shown",
      },
      readWith: "browser",
      audienceGuard: guard,
      howToRead,
      ...(handbook ? { handbookUrl: handbook } : {}),
      modeNote: `The part of the link after # sets La Trobe's view (studentType=${view}) and the year; the server never sees it, so a host browser must open the whole link. The page adds a location (the Melbourne campus, Bundoora, by default); other campuses are chosen with the 'Selected course campus' control and can carry other CRICOS codes, so check the code shown against ${row.cricos}. La Trobe keeps the chosen view in the browser, so keep the fragment on every La Trobe link and say which view you read. The handbook page for course ${row.code ?? ""} prints the CRICOS code.`,
      source,
    };
  }
  if (!handbook) return searchBuilt(row, FINDER.latrobe, audience);
  return {
    url: handbook,
    precision: "course",
    method: "handbook-code",
    checkedOn: RULE_CHECKED_ON.latrobe,
    verifyBy: { titleContains: titleWords(row.name), courseCode: row.code ?? "", cricosCode: row.cricos, codeShownOn: "course page" },
    readWith: "browser",
    audienceGuard: audienceGuard(audience, "the handbook page for the course code, with the CRICOS code printed"),
    howToRead: browserHow("La Trobe answers plain page fetches with a bot check", audience),
    modeNote: `This is La Trobe's handbook page for course ${row.code}: it prints the CRICOS code ${row.cricos} and the course structure, but it is not split by domestic and international students, so it is a structure and code check rather than the entry requirements page. For entry requirements open the course's page on www.latrobe.edu.au/courses and choose the ${audience} view (add #/overview?studentType=${view}&year=${year} after the course address).`,
    source,
  };
}

function uq(row: LinkRow, file: LinkFile, audience: Audience): Built {
  if (!row.path) return searchBuilt(row, FINDER.uq, audience);
  const indicator = audience === "international" ? "I'm an international student" : "I'm a domestic student";
  return {
    url: `https://study.uq.edu.au/study-options/programs/${row.path}?studentType=${audience}`,
    precision: "course",
    method: "name-slug",
    checkedOn: RULE_CHECKED_ON.uq,
    verifyBy: {
      titleContains: titleWords(row.name),
      courseCode: row.code ?? "",
      cricosCode: row.cricos,
      codeShownOn: "course page",
    },
    readWith: "browser",
    audienceGuard: audienceGuard(audience, `the indicator "${indicator}" beside the program title`),
    howToRead:
      "Open this link in a browser tool if you have one (for example a browser extension or connector, or a built-in browser), not a plain page fetch: UQ is not blocking fetches, but its page applies the international or domestic view with a script after it loads, so a plain fetch always shows the domestic view. If the browser shows the wrong indicator, say so and quote nothing from it. With no browser tool, give the user the link and stop.",
    modeNote: `The ?studentType=${audience} part of the link sets UQ's view when the page loads in a browser, and UQ keeps the choice in the browser for later program pages, so keep the parameter on every UQ link and say which indicator you read. The program's details list the CRICOS code ${row.cricos} and program code ${row.code ?? ""} in both views. UQ lists the campuses a program is offered on (for example St Lucia, Gatton, Herston) in the same details; a campus variant can have its own program code and share the CRICOS code, so one CRICOS code covers the program. In the international view the entry score depends on the selections under 'Begin study in', 'Where your qualification is from' and 'Qualification': until they are chosen the page shows a placeholder score (0000) and 'Select an option for all fields above', so say that no score is shown rather than quoting the placeholder.`,
    source: `The University of Queensland's own program page for program ${row.code ?? ""}, which printed the CRICOS code ${row.cricos}, read ${file.source.readOn}`,
  };
}

function rmit(row: LinkRow, file: LinkFile, audience: Audience): Built {
  if (!row.path) return searchBuilt(row, FINDER.rmit, audience);
  const intl = audience === "international";
  return {
    url: `https://www.rmit.edu.au/study-with-us/levels-of-study/${row.path}`,
    precision: "course",
    method: "sitemap-path",
    checkedOn: RULE_CHECKED_ON.rmit,
    verifyBy: {
      titleContains: titleWords(row.name),
      courseCode: (row.code ?? "").toUpperCase(),
      cricosCode: row.cricos,
      codeShownOn: "course page",
    },
    readWith: "browser",
    audienceGuard: audienceGuard(
      audience,
      intl
        ? "the 'International' option selected under 'Student type:' near the top of the page, with the summary showing 'Entry score: See admissions' and fees in AU$ per year (not 'Commonwealth Supported Places' or an ATAR entry score)"
        : "the 'Domestic' option selected under 'Student type:' near the top of the page, with the summary showing an ATAR entry score and 'Commonwealth Supported Places' fees",
    ),
    howToRead:
      "Open this link in a browser tool if you have one (for example a browser extension or connector, or a built-in browser), not a plain page fetch: RMIT is not blocking fetches, but its page HTML carries both the domestic and the international text and a script shows one of them, so a plain fetch mixes the two views and must not be quoted. If you have no browser tool, give the user the link and stop.",
    modeNote: `The link cannot carry the view: RMIT keeps it in a cookie (domesticOrInternational, 90 days, default domestic) that its own 'Student type:' control sets. On the page select '${intl ? "International" : "Domestic"}' under 'Student type:', check the guard text, and say which view you read; the choice then stays for later RMIT pages in that browser. A program page can list several plans and CRICOS codes (campuses, plan years): the plan line that says CRICOS ${row.cricos} is this course; the plan code ${(row.code ?? "").toUpperCase()} is in the address.`,
    source: `RMIT's own program page for ${(row.code ?? "").toUpperCase()}, whose plan table printed the CRICOS code ${row.cricos}, read ${file.source.readOn}`,
  };
}

function unimelb(row: LinkRow, file: LinkFile, audience: Audience): Built {
  if (!row.path) return searchBuilt(row, FINDER.unimelb, audience);
  const verified = row.via === "page";
  return {
    url: `https://study.unimelb.edu.au/find/courses/${row.path}/`,
    precision: verified ? "course" : "candidate",
    method: "sitemap-path",
    checkedOn: RULE_CHECKED_ON.unimelb,
    verifyBy: {
      titleContains: titleWords(row.name),
      ...(row.code ? { courseCode: row.code } : {}),
      ...(audience === "international" ? { cricosCode: row.cricos } : {}),
      codeShownOn: audience === "international" ? "course page" : "not shown",
    },
    readWith: "browser",
    audienceGuard: audienceGuard(
      audience,
      audience === "international"
        ? "the 'International students' option selected under 'Showing information for' (the page then prints 'International VTAC code' and 'CRICOS code' beside the course code)"
        : "the 'Domestic students' option selected under 'Showing information for'",
    ),
    howToRead: browserHow("Melbourne answers plain page fetches with a bot check, and the domestic or international view is a control on the page", audience),
    ...(row.code ? { handbookUrl: `https://handbook.unimelb.edu.au/courses/${row.code.toLowerCase()}` } : {}),
    modeNote: `The page opens in the Domestic students view and holds both views behind a Domestic students / International students option under 'Showing information for' (no URL setting was found; the choice stayed selected on the next course page in the same browser): select the ${audience} one and say which you read. In the international view the page prints the course code${row.code ? ` (${row.code})` : ""}, an International VTAC code and the CRICOS code ${row.cricos}.${verified ? "" : " This pairing is by exact name only: the page was not read, so confirm the CRICOS code on it before quoting."}`,
    source: verified
      ? `the University of Melbourne's own course page (course code and CRICOS code read together), ${file.source.readOn}`
      : `exact name match of the CRICOS course name to the University of Melbourne's own sitemap (${file.source.readOn})`,
  };
}

function searchBuilt(row: LinkRow | undefined, url: string, audience: Audience): Built {
  return {
    url,
    precision: "search",
    method: "finder",
    verifyBy: {
      titleContains: row ? titleWords(row.name) : [],
      codeShownOn: "not shown",
    },
    ...(botChecked(url)
      ? { readWith: "browser" as const, howToRead: browserHow("this university answers plain page fetches with a bot check", audience) }
      : { readWith: "either" as const, howToRead: EITHER_HOW }),
    audienceGuard: audienceGuard(audience),
  };
}

const RULES: Record<string, (row: LinkRow, file: LinkFile, audience: Audience) => Built> = { monash, unsw, uts, unimelb, qut, latrobe, uq, rmit };

export interface LinkInput {
  /** CRICOS provider code (the intl provider id, or the domestic provider's cricosProviderCode). */
  providerId?: string;
  cricosCode?: string;
  audience: Audience;
  /** Course name, used for verify words when the course is not in the index. */
  courseName: string;
  /** The provider's own search or course-list link, or its website, used when the course is not in the index. */
  fallbackUrl?: string;
  /** Force the label of the fallback link: a provider website is "provider" even when it has a path. Default: judged from the URL. */
  fallbackKind?: "provider";
}

/** Hosts that answered plain fetches and headless reads with a bot check in the 4 Dec 2026 tests: read them with a browser tool. */
const BOT_CHECKED = /(^|\.)(monash\.edu|unimelb\.edu\.au|deakin\.edu\.au|latrobe\.edu\.au|qut\.edu\.au)$/;
function botChecked(url: string): boolean {
  try {
    return BOT_CHECKED.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** Classify a fallback link: a path beyond the site root is a finder or search page, a bare host is the provider's home page. */
export function fallbackPrecision(url: string): { precision: Precision; method: Method } {
  try {
    const p = new URL(url);
    const path = p.pathname.replace(/\/+$/, "");
    return path || p.search ? { precision: "search", method: "finder" } : { precision: "provider", method: "home" };
  } catch {
    return { precision: "provider", method: "home" };
  }
}

/** The page link for one course, or undefined when there is nothing to link to. */
export function linkFor(input: LinkInput, index: LinkIndex = getLinkIndex()): PageLink | undefined {
  const hit = input.providerId && input.cricosCode ? index.find(input.providerId, input.cricosCode) : undefined;
  if (hit) {
    const rule = RULES[hit.file.rule];
    if (rule) {
      const b = { ...rule(hit.row, hit.file, input.audience), audience: input.audience };
      const note = input.providerId ? PROVIDER_NOTES[input.providerId] : undefined;
      return { ...b, answerRule: audienceLead(b), ...(note ? { providerNote: note } : {}) };
    }
  }
  if (!input.fallbackUrl || !/^https?:\/\//.test(input.fallbackUrl)) return undefined;
  const { precision, method } = input.fallbackKind === "provider" ? { precision: "provider" as const, method: "home" as const } : fallbackPrecision(input.fallbackUrl);
  return {
    url: input.fallbackUrl,
    precision,
    audience: input.audience,
    method,
    answerRule: audienceLead({ audience: input.audience }),
    ...(input.providerId && PROVIDER_NOTES[input.providerId] ? { providerNote: PROVIDER_NOTES[input.providerId] } : {}),
    verifyBy: { titleContains: titleWords(input.courseName), codeShownOn: "not shown" },
    audienceGuard: audienceGuard(input.audience),
    ...(botChecked(input.fallbackUrl)
      ? {
          readWith: "browser" as const,
          howToRead: browserHow("this university answers plain page fetches with a bot check", input.audience),
        }
      : { readWith: "either" as const, howToRead: EITHER_HOW }),
  };
}

/** One short line for tool text. Never calls a search, candidate or provider link a course page. */
export function pageLinkText(l: PageLink): string {
  const kind =
    l.precision === "course"
      ? "course page link"
      : l.precision === "candidate"
        ? "possible course page (a name-derived link: confirm the page before quoting it)"
        : l.precision === "search"
          ? "search or course-list link (not the course's own page)"
          : "provider home page (not the course's own page)";
  const parts = [
    `${kind}: ${l.url}`,
    `Audience: ${l.audience}.`,
    `How to read it: ${l.howToRead}`,
    `Must show: ${l.audienceGuard.mustShow}. Never quote ${l.audienceGuard.neverQuote.join(", ")} as if they applied to the ${l.audience} student, unless the ${l.audience} section itself names them (then quote it as that section says). Say which view you read and the heading or control that showed it. If only the ${l.audience === "international" ? "domestic" : "international"} view is readable, say so plainly and stop rather than summarising it.`,
    l.verifyBy.titleContains.length
      ? `Check the page title mentions ${l.verifyBy.titleContains.join(" and ")}${l.verifyBy.cricosCode && l.verifyBy.codeShownOn === "course page" ? ` and shows CRICOS ${l.verifyBy.cricosCode}` : ""} before quoting it; if it does not, say so and give the search link instead.`
      : "",
    l.handbookUrl ? `Handbook page (prints the CRICOS code ${l.verifyBy.cricosCode ?? ""}): ${l.handbookUrl}.` : "",
    l.modeNote ?? "",
    l.providerNote ?? "",
    l.checkedOn ? `Rule last checked on the live site ${l.checkedOn}.` : "",
    l.source ? `Pair from ${l.source}.` : "",
  ];
  return parts.filter(Boolean).join(" ");
}
