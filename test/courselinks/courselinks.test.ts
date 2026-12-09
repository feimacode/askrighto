import { describe, expect, it } from "vitest";
import { dedupe, parseMonash, parseQut, parseUnsw, parseUts, toYaml, PROVIDERS } from "../../scripts/course-links/parsers.mjs";
import { LinkIndex, parseLinkFile, readLinkFiles } from "../../src/courselinks/load.js";
import { fallbackPrecision, linkFor, pageLinkText, qutSlug, latrobeSlug, slugFor, titleWords } from "../../src/courselinks/rules.js";
import { bannedIn, READING_CHECKLIST } from "../../src/courses/notice.js";
import { INTL_READING_CHECKLIST } from "../../src/intl/notice.js";
import { readFileSync } from "node:fs";

const FILE = (extra = "") => `providerId: "00008C"
name: "Test University"
rule: monash
source:
  name: "Test Guide"
  edition: "2027"
  readOn: "2026-12-04"
generatedAt: "2026-12-06"
courses:
  - { cricos: "075119J", code: "M2006", name: "Bachelor of Nursing" }
${extra}`;

describe("link index loader", () => {
  it("loads a good file", () => {
    const f = parseLinkFile(FILE(), "t");
    expect(f.courses).toHaveLength(1);
    expect(new LinkIndex([f]).find("00008C", "075119J")?.row.code).toBe("M2006");
    expect(new LinkIndex([f]).find("00008C", "000000A")).toBeUndefined();
    expect(new LinkIndex([f]).has("00098G")).toBe(false);
  });
  it("rejects a duplicate CRICOS code, a duplicate course code, an extra field and a missing header field", () => {
    expect(() => parseLinkFile(FILE('  - { cricos: "075119J", code: "M9999", name: "x" }'), "t")).toThrow(/duplicate CRICOS/);
    expect(() => parseLinkFile(FILE('  - { cricos: "094997E", code: "M2006", name: "x" }'), "t")).toThrow(/duplicate course code/);
    expect(() => parseLinkFile(FILE('  - { cricos: "094997E", code: "M2012", name: "x", fee: 1 }'), "t")).toThrow(/unknown field "fee"/);
    expect(() => parseLinkFile(FILE().replace('  readOn: "2026-12-04"\n', ""), "t")).toThrow(/missing "readOn"/);
    expect(() => parseLinkFile(FILE('  - { cricos: "12", code: "M1", name: "x" }'), "t")).toThrow(/not a CRICOS/);
  });
});

describe("shipped link files", () => {
  const files = readLinkFiles();
  const by = Object.fromEntries(files.map((f) => [f.rule, f]));
  it("holds the three pilot providers with source, edition and read date", () => {
    expect(Object.keys(by).sort()).toEqual(["latrobe", "monash", "qut", "unimelb", "unsw", "uq", "uts", "rmit"].sort());
    for (const f of files) {
      expect(f.source.name && f.source.edition && f.source.readOn && f.generatedAt).toBeTruthy();
      expect(f.courses.length).toBeGreaterThan(40);
    }
  });
  it("holds identifiers and names only", () => {
    for (const f of files) for (const r of f.courses) expect(Object.keys(r).every((k) => ["code", "cricos", "name", "path", "via"].includes(k))).toBe(true);
  });
});

describe("link rules", () => {
  const idx = new LinkIndex(readLinkFiles());
  it("Monash: course precision, international parameter only for the international audience, handbook url", () => {
    const i = linkFor({ providerId: "00008C", cricosCode: "075119J", audience: "international", courseName: "Bachelor of Nursing" }, idx)!;
    expect(i.url).toBe("https://www.monash.edu/study/courses/find-a-course/m2006?international=true");
    expect(i.precision).toBe("course");
    expect(i.audience).toBe("international");
    expect(i.handbookUrl).toBe("https://handbook.monash.edu/2027/courses/M2006");
    expect(i.checkedOn).toBe("2026-12-04");
    expect(i.modeNote).toMatch(/not remember/);
    const d = linkFor({ providerId: "00008C", cricosCode: "075119J", audience: "domestic", courseName: "Bachelor of Nursing" }, idx)!;
    expect(d.url).toBe("https://www.monash.edu/study/courses/find-a-course/m2006");
    expect(d.audience).toBe("domestic");
  });
  it("a link that needs a browser says so, says what to do when a fetch fails, and forbids the other mode's page", () => {
    for (const [p, c] of [["00008C", "075119J"], ["00098G", "001916C"], ["00099F", "019877B"]] as const) {
      const l = linkFor({ providerId: p, cricosCode: c, audience: "international", courseName: "Bachelor of Nursing" }, idx)!;
      expect(l.readWith).toBe("browser");
      expect(l.howToRead).toMatch(/browser tool/);
      expect(l.howToRead).toMatch(/browser extension/);
      expect(l.howToRead).toMatch(/fails|bot check/);
      expect(l.howToRead).toMatch(/domestic version/);
      expect(pageLinkText(l)).toContain("How to read it:");
    }
    const d = linkFor({ providerId: "00008C", cricosCode: "075119J", audience: "domestic", courseName: "x" }, idx)!;
    expect(d.howToRead).toMatch(/international version/);
    const f = linkFor({ providerId: "00116K", audience: "domestic", courseName: "x", fallbackUrl: "https://example.edu.au/courses" }, idx)!;
    expect(f.readWith).toBe("either");
    expect(f.howToRead).toMatch(/give the user the link and stop/);
    for (const url of ["https://study.unimelb.edu.au/find", "https://www.deakin.edu.au/courses", "https://www.latrobe.edu.au/courses", "https://www.qut.edu.au/study", "https://www.monash.edu/study/courses/find-a-course"]) {
      const b = linkFor({ providerId: "00116K", audience: "international", courseName: "x", fallbackUrl: url }, idx)!;
      expect(b.readWith, url).toBe("browser");
      expect(b.howToRead, url).toMatch(/browser tool/);
    }
  });
  it("audience gate: international and domestic links name what the page must show and what is never quoted", () => {
    const intl = linkFor({ providerId: "00008C", cricosCode: "075119J", audience: "international", courseName: "x" }, idx)!;
    expect(intl.audienceGuard.mustShow).toBe("Entry Requirements (International students)");
    for (const w of ["VCE", "ATAR", "selection rank", "VTAC"]) expect(intl.audienceGuard.neverQuote).toContain(w);
    expect(intl.answerRule).toMatch(/^This answer is for an INTERNATIONAL applicant\. Quote only the page's international section\./);
    expect(intl.answerRule).toMatch(/shows the domestic view, do not quote any entry requirement from it: say the international view did not load/);
    const dom = linkFor({ providerId: "00008C", cricosCode: "075119J", audience: "domestic", courseName: "x" }, idx)!;
    expect(dom.audienceGuard.mustShow).toBe("Entry Requirements (Domestic students)");
    expect(dom.audienceGuard.neverQuote).toContain("the international students section");
    expect(dom.answerRule).toMatch(/^This answer is for a DOMESTIC applicant/);
    const unsw = linkFor({ providerId: "00098G", cricosCode: "001916C", audience: "international", courseName: "x" }, idx)!;
    expect(unsw.audienceGuard.mustShow).toMatch(/international view/);
    const fb = linkFor({ providerId: "00116K", audience: "international", courseName: "x", fallbackUrl: "https://example.edu.au/courses" }, idx)!;
    expect(fb.audienceGuard.audience).toBe("international");
    const text = pageLinkText(intl);
    expect(text).toMatch(/Never quote VCE/);
    expect(text).toMatch(/Say which view you read and the heading or control that showed it/);
    expect(text).toMatch(/stop rather than summarising it/);
    expect(bannedIn(text)).toEqual([]);
  });
  it("the reading lists invite one audience only", () => {
    for (const x of INTL_READING_CHECKLIST.slice(0, 2)) expect(x).toMatch(/international section only/);
    expect(INTL_READING_CHECKLIST.join(" ")).not.toMatch(/\bATAR\b.*\bselection rank\b.*\bguaranteed\b/i);
    for (const x of READING_CHECKLIST.slice(0, 3)) expect(x).toMatch(/domestic section only/);
  });
  it("the notices, instructions and both skills say never mix audiences", () => {
    for (const f of ["src/courses/notice.ts", "src/courses/instructions.ts", "src/intl/notice.ts", "src/intl/instructions.ts", "plugin/skills/domestic-course-research/SKILL.md", "plugin/skills/intl-course-finder/SKILL.md"]) {
      const t = readFileSync(f, "utf8");
      expect(t, f).toMatch(/mix audiences/i);
      expect(t, f).toMatch(/which audience view you read/);
    }
  });
  it("UNSW and UTS: candidate name slugs, never labelled course", () => {
    const u = linkFor({ providerId: "00098G", cricosCode: "001916C", audience: "international", courseName: "Bachelor of Arts" }, idx)!;
    expect(u.url).toBe("https://www.unsw.edu.au/study/undergraduate/bachelor-of-arts");
    expect(u.precision).toBe("candidate");
    const e = linkFor({ providerId: "00098G", cricosCode: "056835E", audience: "international", courseName: "x" }, idx)!;
    expect(e.url).toBe("https://www.unsw.edu.au/study/undergraduate/bachelor-of-engineering-honours");
    const t = linkFor({ providerId: "00099F", cricosCode: "019877B", audience: "domestic", courseName: "Bachelor of Nursing" }, idx)!;
    expect(t.url).toBe("https://www.uts.edu.au/courses/bachelor-of-nursing");
    expect(t.precision).toBe("candidate");
    expect(t.modeNote).toMatch(/Course not found/);
    expect(t.verifyBy).toMatchObject({ cricosCode: "019877B", codeShownOn: "course page" });
  });
  it("a name that cannot give a slug falls back to the finder with precision search", () => {
    const idx2 = new LinkIndex([
      parseLinkFile(FILE().replace("rule: monash", "rule: unsw").replace('"Bachelor of Nursing"', '"Bachelor of Arts/ Bachelor of Education (Secondary)"'), "t"),
    ]);
    const l = linkFor({ providerId: "00008C", cricosCode: "075119J", audience: "international", courseName: "x" }, idx2)!;
    expect(l.precision).toBe("search");
    expect(l.method).toBe("finder");
  });
  it("a course outside the bridge keeps the provider link with an honest label", () => {
    const s = linkFor({ providerId: "00113B", cricosCode: "018327G", audience: "international", courseName: "Bachelor of Science", fallbackUrl: "https://www.deakin.edu.au/courses" }, idx)!;
    expect(s.precision).toBe("search");
    const h = linkFor({ providerId: "00113B", cricosCode: "018327G", audience: "international", courseName: "Bachelor of Science", fallbackUrl: "https://www.deakin.edu.au/" }, idx)!;
    expect(h.precision).toBe("provider");
    expect(linkFor({ providerId: "00113B", audience: "international", courseName: "x" }, idx)).toBeUndefined();
    expect(fallbackPrecision("https://www.example.edu.au").precision).toBe("provider");
  });
  it("only the Monash rule and page-verified Melbourne, QUT, La Trobe, UQ and RMIT rows ever say course", () => {
    for (const f of readLinkFiles()) {
      for (const r of f.courses) {
        const l = linkFor({ providerId: f.providerId, cricosCode: r.cricos, audience: "international", courseName: r.name }, idx)!;
        const wantCourse = f.rule === "monash" || ((f.rule === "unimelb" || f.rule === "qut" || f.rule === "latrobe" || f.rule === "uq" || f.rule === "rmit") && r.via === "page");
        expect(l.precision === "course").toBe(wantCourse);
        expect(l.url).toMatch(/^https:\/\//);
      }
    }
  });
  it("Melbourne: page rows are course pages, name rows are candidates, both browser-first with the structure note", () => {
    const page = linkFor({ providerId: "00116K", cricosCode: "002167E", audience: "international", courseName: "Bachelor of Arts" }, idx)!;
    expect(page.url).toBe("https://study.unimelb.edu.au/find/courses/undergraduate/bachelor-of-arts/");
    expect(page.precision).toBe("course");
    expect(page.method).toBe("sitemap-path");
    expect(page.handbookUrl).toBe("https://handbook.unimelb.edu.au/courses/b-arts");
    expect(page.verifyBy).toMatchObject({ courseCode: "B-ARTS", cricosCode: "002167E", codeShownOn: "course page" });
    expect(page.readWith).toBe("browser");
    expect(page.audienceGuard.mustShow).toMatch(/International students.*selected/);
    expect(page.modeNote).toMatch(/Domestic students view/);
    expect(page.modeNote).toMatch(/International VTAC code/);
    expect(page.providerNote).toMatch(/Never assume a professional degree can be started straight from school/);
    expect(page.providerNote).toMatch(/read 6 Dec 2026/);
    expect(page.providerNote).toMatch(/https:\/\/study\.unimelb\.edu\.au\/find\/pathways\//);
    expect(page.providerNote).not.toMatch(/\d+\s*(%|years|weeks)/);
    expect(bannedIn(pageLinkText(page))).toEqual([]);
    const dom = linkFor({ providerId: "00116K", cricosCode: "002167E", audience: "domestic", courseName: "Bachelor of Arts" }, idx)!;
    expect(dom.audienceGuard.mustShow).toMatch(/Domestic students.*selected/);
    expect(dom.verifyBy.cricosCode).toBeUndefined();
    const names = readLinkFiles().find((f) => f.rule === "unimelb")!.courses.filter((r) => r.via === "name");
    expect(names.length).toBeGreaterThan(50);
    const n = names[0]!;
    const nl = linkFor({ providerId: "00116K", cricosCode: n.cricos, audience: "international", courseName: n.name }, idx)!;
    expect(nl.precision).toBe("candidate");
    expect(nl.modeNote).toMatch(/exact name only/);
    expect(nl.handbookUrl).toBeUndefined();
    // a Melbourne course with no row still gets the structure note on its provider link
    const fb = linkFor({ providerId: "00116K", cricosCode: "000000A", audience: "international", courseName: "x", fallbackUrl: "http://www.unimelb.edu.au/" }, idx)!;
    expect(fb.precision).toBe("provider");
    expect(fb.providerNote).toMatch(/Master of Nursing Science/);
  });
  it("row loader: name rows may omit the code, others may not, and a Melbourne code may repeat", () => {
    const base = (rule: string, rows: string) => `providerId: "00116K"\nname: "T"\nrule: ${rule}\nsource: { name: "S", edition: "e", readOn: "2026-12-06" }\ngeneratedAt: "2026-12-06"\ncourses:\n${rows}\n`;
    expect(() => parseLinkFile(base("unimelb", '  - { cricos: "123456A", name: "X", path: "graduate/x", via: name }'), "t")).not.toThrow();
    expect(() => parseLinkFile(base("unimelb", '  - { cricos: "123456A", name: "X", path: "graduate/x", via: page }'), "t")).toThrow(/missing "code"/);
    expect(() => parseLinkFile(base("unimelb", '  - { cricos: "123456A", name: "X", path: "bad path", via: name }'), "t")).toThrow(/slug or level\/slug/);
    expect(() => parseLinkFile(base("unimelb", '  - { cricos: "123456A", code: "MC-X", name: "X", via: page }\n  - { cricos: "123457B", code: "MC-X", name: "X", via: page }'), "t")).not.toThrow();
    expect(() => parseLinkFile(base("monash", '  - { cricos: "123456A", code: "M1", name: "X" }\n  - { cricos: "123457B", code: "M1", name: "Y" }'), "t")).toThrow(/duplicate course code/);
    expect(() => parseLinkFile(base("unimelb", '  - { cricos: "123456A", name: "X", via: maybe }'), "t")).toThrow(/via must be/);
  });
  it("QUT: view parameter by audience, course only for page-verified rows, browser-first, banner guard", () => {
    const qf = (via: string) =>
      new LinkIndex([
        parseLinkFile(
          `providerId: "00213J"\nname: "Q"\nrule: qut\nsource: { name: "S", edition: "2027", readOn: "2026-12-06" }\ngeneratedAt: "2026-12-06"\ncourses:\n  - { cricos: "003501K", code: "NS42", name: "Bachelor of Nursing", via: ${via} }\n  - { cricos: "114957K", code: "EN80", name: "Master of Engineering Management / Master of Engineering Technology" }\n`,
          "t",
        ),
      ]);
    const i = linkFor({ providerId: "00213J", cricosCode: "003501K", audience: "international", courseName: "x" }, qf("page"))!;
    expect(i.url).toBe("https://www.qut.edu.au/courses/bachelor-of-nursing?international");
    expect(i.precision).toBe("course");
    expect(i.readWith).toBe("browser");
    expect(i.audienceGuard.mustShow).toMatch(/You are viewing international students' course information/);
    expect(i.verifyBy).toMatchObject({ courseCode: "NS42", cricosCode: "003501K" });
    expect(i.modeNote).toMatch(/keep the parameter on every QUT link/);
    const d = linkFor({ providerId: "00213J", cricosCode: "003501K", audience: "domestic", courseName: "x" }, qf("page"))!;
    expect(d.url).toBe("https://www.qut.edu.au/courses/bachelor-of-nursing?domestic");
    expect(d.audienceGuard.mustShow).toMatch(/Australian and New Zealand students/);
    expect(d.verifyBy.cricosCode).toBeUndefined();
    expect(linkFor({ providerId: "00213J", cricosCode: "003501K", audience: "international", courseName: "x" }, qf("guide"))!.precision).toBe("candidate");
    const dbl = linkFor({ providerId: "00213J", cricosCode: "114957K", audience: "international", courseName: "x" }, qf("guide"))!;
    expect(dbl.precision).toBe("search");
    expect(qutSlug("Master of Nursing \u2013 Entry to Practice")).toBe("master-of-nursing-entry-to-practice");
    expect(qutSlug("Bachelor of Laws (Honours)")).toBe("bachelor-of-laws-honours");
    expect(qutSlug("Bachelor of Business / Bachelor of Laws")).toBeUndefined();
    expect(bannedIn(pageLinkText(i))).toEqual([]);
  });
  it("QUT guide parser: table rows, entry tables and course boxes; a wrapped name is not trusted; conflicts resolve by register name", () => {
    const t = [
      "Bachelor of Business Yes BS05 003491G GP 3 years Feb, Jul $1 6.5 (6)",
      "Bachelor of Business – International",
      "with international study year, all majors Yes BS08 083019B GP 4 years Feb $1 6.5 (6)",
      "Bachelor of Business BS05 003491G 6.5 (6) 8 60%",
      "CRICOS 003491G",
      "Course code BV99",
      "Bachelor of Laws (Honours) No LW38 083020J GP 4 years",
      "Bachelor of Laws (Honours) (Graduate Entry) No LW39 083020J GP 3 years",
    ].join("\n");
    const rows = parseQut(t);
    expect(rows.find((r) => r.code === "BS08")?.name).toBe("");
    expect(rows.find((r) => r.code === "BS05")?.name).toBe("Bachelor of Business");
    expect(rows.map((r) => r.code).sort()).toEqual(["BS05", "BS08", "BV99", "LW38", "LW39"]);
    const reg = new Map([["003491G", "Bachelor of Business"], ["083020J", "Bachelor of Laws (Honours)"]]);
    const d = dedupe(rows, reg);
    expect(d.kept.map((r) => r.code).sort()).toEqual(["BS05", "BS08", "LW38"]);
    expect(d.dropped.map((r) => r.code).sort()).toEqual(["BV99", "LW39"]);
    expect(dedupe(rows).kept.map((r) => r.code)).toEqual(["BS08"]);
  });
  it("La Trobe: fragment view, handbook code, campus note, handbook-only rows", () => {
    const lf = new LinkIndex([
      parseLinkFile(
        `providerId: "00115M"\nname: "L"\nrule: latrobe\nsource: { name: "S", edition: "2027", readOn: "2026-12-07" }\ngeneratedAt: "2026-12-07"\ncourses:\n  - { cricos: "113570D", code: "HB003", name: "Bachelor of Nursing", path: "bachelor-of-nursing", via: page }\n  - { cricos: "123456A", code: "HB003W", name: "Bachelor of Nursing", via: page }\n`,
        "t",
      ),
    ]);
    const i = linkFor({ providerId: "00115M", cricosCode: "113570D", audience: "international", courseName: "x" }, lf)!;
    expect(i.url).toBe("https://www.latrobe.edu.au/courses/bachelor-of-nursing#/overview?studentType=int&year=2027");
    expect(i.precision).toBe("course");
    expect(i.handbookUrl).toBe("https://handbook.latrobe.edu.au/courses/2027/HB003");
    expect(i.readWith).toBe("browser");
    expect(i.audienceGuard.mustShow).toMatch(/Course information for international students/);
    expect(i.modeNote).toMatch(/not seen|server never sees/);
    expect(i.modeNote).toMatch(/Melbourne campus|Bundoora/);
    expect(i.modeNote).toMatch(/other CRICOS codes/);
    expect(i.howToRead).toMatch(/after #/);
    const d = linkFor({ providerId: "00115M", cricosCode: "113570D", audience: "domestic", courseName: "x" }, lf)!;
    expect(d.url).toBe("https://www.latrobe.edu.au/courses/bachelor-of-nursing#/overview?studentType=dom&year=2027");
    const h = linkFor({ providerId: "00115M", cricosCode: "123456A", audience: "international", courseName: "x" }, lf)!;
    expect(h.url).toBe("https://handbook.latrobe.edu.au/courses/2027/HB003W");
    expect(h.method).toBe("handbook-code");
    expect(h.modeNote).toMatch(/not split by domestic and international/);
    expect(latrobeSlug("Bachelor of Nursing (Enrolled Nurse Pathway)")).toBe("bachelor-of-nursing-enrolled-nurse-pathway");
    expect(latrobeSlug("Bachelor of Arts / Bachelor of Laws")).toBeUndefined();
    expect(bannedIn(pageLinkText(i))).toEqual([]);
  });
  it("UQ: program path with the view parameter, browser-first because the view is applied by script, repeated program code allowed", () => {
    const uf = new LinkIndex([
      parseLinkFile(
        `providerId: "00025B"\nname: "U"\nrule: uq\nsource: { name: "S", edition: "2027", readOn: "2026-12-08" }\ngeneratedAt: "2026-12-08"\ncourses:\n  - { cricos: "050456J", code: "2241", name: "Bachelor of Nursing", path: "bachelor-nursing-2241", via: page }\n  - { cricos: "050457H", code: "2241", name: "Bachelor of Nursing", path: "bachelor-nursing-2241", via: page }\n`,
        "t",
      ),
    ]);
    const i = linkFor({ providerId: "00025B", cricosCode: "050456J", audience: "international", courseName: "x" }, uf)!;
    expect(i.url).toBe("https://study.uq.edu.au/study-options/programs/bachelor-nursing-2241?studentType=international");
    expect(i.precision).toBe("course");
    expect(i.readWith).toBe("browser");
    expect(i.howToRead).toMatch(/plain fetch always shows the domestic view/);
    expect(i.audienceGuard.mustShow).toMatch(/I'm an international student/);
    expect(i.modeNote).toMatch(/keeps the choice in the browser/);
    expect(i.verifyBy).toMatchObject({ courseCode: "2241", cricosCode: "050456J" });
    const d = linkFor({ providerId: "00025B", cricosCode: "050456J", audience: "domestic", courseName: "x" }, uf)!;
    expect(d.url).toContain("?studentType=domestic");
    expect(d.audienceGuard.mustShow).toMatch(/I'm a domestic student/);
    expect(bannedIn(pageLinkText(i))).toEqual([]);
  });
  it("RMIT: plain address, view chosen by the page's own control (cookie), browser-first because the HTML mixes both views, plan with several CRICOS codes", () => {
    const rf = new LinkIndex([
      parseLinkFile(
        `providerId: "00122A"\nname: "R"\nrule: rmit\nsource: { name: "S", edition: "2027", readOn: "2026-12-08" }\ngeneratedAt: "2026-12-08"\ncourses:\n  - { cricos: "114027H", code: "bp032", name: "Bachelor of Nursing", path: "undergraduate-study/bachelor-degrees/bachelor-of-nursing-bp032", via: page }\n  - { cricos: "023212J", code: "bp032", name: "Bachelor of Nursing", path: "undergraduate-study/bachelor-degrees/bachelor-of-nursing-bp032", via: page }\n`,
        "t",
      ),
    ]);
    const i = linkFor({ providerId: "00122A", cricosCode: "114027H", audience: "international", courseName: "x" }, rf)!;
    expect(i.url).toBe("https://www.rmit.edu.au/study-with-us/levels-of-study/undergraduate-study/bachelor-degrees/bachelor-of-nursing-bp032");
    expect(i.url).not.toMatch(/\?|#/);
    expect(i.precision).toBe("course");
    expect(i.readWith).toBe("browser");
    expect(i.howToRead).toMatch(/mixes the two views/);
    expect(i.audienceGuard.mustShow).toMatch(/'International' option selected under 'Student type:'/);
    expect(i.audienceGuard.mustShow).toMatch(/Entry score: See admissions/);
    expect(i.modeNote).toMatch(/cannot carry the view/);
    expect(i.modeNote).toMatch(/domesticOrInternational/);
    expect(i.modeNote).toMatch(/several plans and CRICOS codes/);
    expect(i.verifyBy).toMatchObject({ courseCode: "BP032", cricosCode: "114027H" });
    const d = linkFor({ providerId: "00122A", cricosCode: "023212J", audience: "domestic", courseName: "x" }, rf)!;
    expect(d.url).toBe(i.url);
    expect(d.audienceGuard.mustShow).toMatch(/'Domestic' option selected/);
    expect(bannedIn(pageLinkText(i))).toEqual([]);
  });
  it("slugs", () => {
    expect(slugFor("Bachelor of Engineering (Hons)#")).toBe("bachelor-of-engineering-honours");
    expect(slugFor("Bachelor of Psychological Science*")).toBe("bachelor-of-psychological-science");
    expect(slugFor("Bachelor of Arts/ Bachelor of Education")).toBeUndefined();
    expect(slugFor("Bachelor of Science (Computer Science)")).toBeUndefined();
    expect(slugFor("Digital and Social Media")).toBeUndefined();
    expect(titleWords("Bachelor of Business and Information Technology")).toEqual(["business", "information", "technology"]);
  });
  it("the text uses no banned wording and never calls a non-course link a course page", () => {
    for (const aud of ["international", "domestic"] as const) {
      for (const [p, c] of [["00008C", "075119J"], ["00098G", "001916C"], ["00099F", "019877B"]] as const) {
        const l = linkFor({ providerId: p, cricosCode: c, audience: aud, courseName: "Bachelor of Nursing" }, idx)!;
        const text = pageLinkText(l);
        expect(bannedIn(text)).toEqual([]);
        if (l.precision !== "course") expect(text).not.toMatch(/^course page link/);
        expect(text).toMatch(/title/);
      }
    }
  });
});

describe("guide parsers (fixture text with made-up codes)", () => {
  it("Monash", () => {
    const t = "Bachelor of Testing\nCOURSE CODE: M0001 CRICOS CODE: 123456A\nLOCATION CLAYTON";
    expect(parseMonash(t)).toEqual([{ cricos: "123456A", code: "M0001", name: "Bachelor of Testing" }]);
  });
  it("Monash drops a footnote digit stuck to the title", () => {
    const t = "Bachelor of Testing (Honours)1\nCOURSE CODE: M0002 CRICOS CODE: 123456A";
    expect(parseMonash(t)[0]?.name).toBe("Bachelor of Testing (Honours)");
  });
  it("UNSW", () => {
    expect(parseUnsw("Bachelor of Testing* 9999 123456A 3 Feb/May 50,000 6.5 (6.0)")).toEqual([{ cricos: "123456A", code: "9999", name: "Bachelor of Testing" }]);
  });
  it("UTS", () => {
    expect(parseUts("C99999 123456A Bachelor of Testing    6 $1 Feb/ Jul 80")).toEqual([{ cricos: "123456A", code: "C99999", name: "Bachelor of Testing" }]);
  });
  it("dedupe keeps repeats once and drops conflicts; toYaml loads back", () => {
    const rows = [
      { cricos: "123456A", code: "C1", name: "A" },
      { cricos: "123456A", code: "C1", name: "A" },
      { cricos: "123457B", code: "C2", name: "B" },
      { cricos: "123457B", code: "C3", name: "B" },
      { cricos: "123458C", code: "C4", name: "D" },
      { cricos: "123459D", code: "C4", name: "E" },
    ];
    const d = dedupe(rows);
    expect(d.repeats).toBe(1);
    expect(d.kept).toEqual([{ cricos: "123456A", code: "C1", name: "A" }]);
    expect(d.dropped).toHaveLength(4);
    const ok = dedupe(rows.slice(0, 2));
    const y = toYaml(PROVIDERS.uts, ok.kept, "2026-12-06");
    expect(parseLinkFile(y, "t").courses).toEqual(ok.kept);
  });
});
