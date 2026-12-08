/** Course link bridge: identifier pairs read from a university's own published course guide, and the link a rule builds from one. */

export type Audience = "international" | "domestic";
export type Precision = "course" | "candidate" | "search" | "provider";
export type Method = "code-redirect" | "name-slug" | "sitemap-path" | "handbook-code" | "finder" | "home";

/** A row of a link index file: identifiers only, plus the printed name (used for matching and slug building). */
export interface LinkRow {
  cricos: string;
  /** The university's own course code. Absent only for a row paired by exact name (via "name"). */
  code?: string;
  name: string;
  /** The page path: Melbourne's level and slug under /find/courses/ (from its sitemap), or La Trobe's course slug under /courses/ (its page was fetched and the title matched). */
  path?: string;
  /** How the pair was made: "guide" (default, from the university's published guide), "page" (the course page printed both codes) or "name" (exact, unique name match; the page was not read). */
  via?: "guide" | "page" | "name";
}

/** One provider's link index file (data/course-links/<provider>.yaml). */
export interface LinkFile {
  /** CRICOS provider code, the key shared by the domestic and international indexes. */
  providerId: string;
  name: string;
  /** Which link rule builds URLs for this provider. */
  rule: string;
  source: {
    /** The university's own published guide the pairs were read from. */
    name: string;
    edition: string;
    /** Date the guide was read. */
    readOn: string;
  };
  generatedAt: string;
  courses: LinkRow[];
}

export interface AudienceGuard {
  audience: Audience;
  /** The heading or control the page must show for this audience. */
  mustShow: string;
  /** Sections and typical terms of the other audience's view; never quoted as if they applied, unless this audience's own section names them. */
  neverQuote: string[];
}

export interface VerifyBy {
  /** Words the page title or heading should contain. */
  titleContains: string[];
  /** CRICOS course code to look for, when the university prints it. */
  cricosCode?: string;
  /** The university's own course code, when the page prints it. */
  courseCode?: string;
  codeShownOn: "course page" | "handbook page" | "not shown";
}

export interface PageLink {
  url: string;
  precision: Precision;
  audience: Audience;
  method: Method;
  /** Date the rule that built this link was last checked on the live site; absent for finder and provider links. */
  checkedOn?: string;
  verifyBy: VerifyBy;
  modeNote?: string;
  /** The one rule for answering: this audience only, and what to do when the page shows the other view. */
  answerRule: string;
  /** The audience gate: what the page must show before anything is quoted, and what is never quoted from the other audience's view. */
  audienceGuard: AudienceGuard;
  /** What to read this link with: a browser tool (a plain fetch is blocked or cannot switch the mode) or either. */
  readWith: "browser" | "either";
  /** One instruction on how to open the link and what to do when it will not load. */
  howToRead: string;
  /** A short structure note about the provider (for example how Melbourne's degrees are arranged), with the pages it comes from. */
  providerNote?: string;
  /** Monash and Melbourne: the handbook page, which prints the CRICOS code. */
  handbookUrl?: string;
  /** Where the pair came from, for a bridged link. */
  source?: string;
}
