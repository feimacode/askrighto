import { describe, expect, it } from "vitest";
import { dedupe, parseMonash, parseUnsw, parseUts, toYaml, PROVIDERS } from "../../scripts/course-links/parsers.mjs";
import { LinkIndex, parseLinkFile, readLinkFiles } from "../../src/courselinks/load.js";
import { fallbackPrecision, linkFor, pageLinkText, slugFor, titleWords } from "../../src/courselinks/rules.js";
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
    expect(Object.keys(by).sort()).toEqual(["monash", "unsw", "uts"]);
    for (const f of files) {
      expect(f.source.name && f.source.edition && f.source.readOn && f.generatedAt).toBeTruthy();
      expect(f.courses.length).toBeGreaterThan(40);
    }
  });
  it("holds identifiers and names only", () => {
    for (const f of files) for (const r of f.courses) expect(Object.keys(r).sort()).toEqual(["code", "cricos", "name"]);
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
    for (const url of ["https://study.unimelb.edu.au/find", "https://www.deakin.edu.au/courses", "https://www.latrobe.edu.au/courses", "https://www.qut.edu.au/study/browse-for-a-course", "https://www.monash.edu/study/courses/find-a-course"]) {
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
    const s = linkFor({ providerId: "00116K", cricosCode: "002153M", audience: "international", courseName: "Bachelor of Science", fallbackUrl: "https://study.unimelb.edu.au/find" }, idx)!;
    expect(s.precision).toBe("search");
    const h = linkFor({ providerId: "00116K", cricosCode: "002153M", audience: "international", courseName: "Bachelor of Science", fallbackUrl: "https://www.unimelb.edu.au/" }, idx)!;
    expect(h.precision).toBe("provider");
    expect(linkFor({ providerId: "00116K", audience: "international", courseName: "x" }, idx)).toBeUndefined();
    expect(fallbackPrecision("https://www.example.edu.au").precision).toBe("provider");
  });
  it("only the Monash rule ever says course", () => {
    for (const f of readLinkFiles()) {
      for (const r of f.courses) {
        const l = linkFor({ providerId: f.providerId, cricosCode: r.cricos, audience: "international", courseName: r.name }, idx)!;
        expect(l.precision === "course").toBe(f.rule === "monash");
        expect(l.url).toMatch(/^https:\/\//);
      }
    }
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
