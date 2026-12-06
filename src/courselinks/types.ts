/** Course link bridge: identifier pairs read from a university's own published course guide, and the link a rule builds from one. */

export type Audience = "international" | "domestic";
export type Precision = "course" | "candidate" | "search" | "provider";
export type Method = "code-redirect" | "name-slug" | "finder" | "home";

/** A row of a link index file: identifiers only, plus the printed name (used for matching and slug building). */
export interface LinkRow {
  cricos: string;
  code: string;
  name: string;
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

export interface VerifyBy {
  /** Words the page title or heading should contain. */
  titleContains: string[];
  /** CRICOS course code to look for, when the university prints it. */
  cricosCode?: string;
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
  /** Monash only: the handbook page, which prints the CRICOS code. */
  handbookUrl?: string;
  /** Where the pair came from, for a bridged link. */
  source?: string;
  /** "browser": this site's bot check stopped plain fetch and headless reads (checked 4 Dec 2026), so read it with a browser tool. */
  readWith?: "browser";
}
