import { describe, expect, it } from "vitest";
import corpus from "./corpus.json" with { type: "json" };
import misses from "./misses.json" with { type: "json" };
import { compileQuery, nearMisses, rankRecords, scoreRecord, vocabulary, type SearchField } from "../../src/core/search/index.js";
import synonyms from "../../src/core/search/synonyms.json" with { type: "json" };

type C = (typeof corpus.courses)[number];
const places = vocabulary(corpus.courses.flatMap((c) => c.campus));
const courseFields = (c: C): SearchField[] => [
  { name: "name", weight: 3, text: c.name },
  { name: "field", weight: 2, text: c.field },
  { name: "provider", weight: 1, text: c.provider, synonyms: false },
  ...c.campus.map((x) => ({ name: "campus", weight: 1, text: x, synonyms: false })),
];
const occFields = (n: string): SearchField[] => [{ name: "name", weight: 3, text: n }];
const searchCourses = (query: string, keywords?: string[]) =>
  rankRecords(compileQuery(query, keywords, { isPlace: (w) => places.has(w) }), corpus.courses, courseFields);

describe("matcher rules", () => {
  it("does not let filler or place words empty the result", () => {
    const r = searchCourses("nursing degree in Melbourne");
    expect(r.length).toBeGreaterThan(0);
    expect(r[0]!.item.campus).toContain("Melbourne City");
    // Place word ranks, it is not required: the other nursing courses are still found.
    expect(r.map((x) => x.item.provider)).toContain("Monash University");
  });
  it("still requires every content word", () => {
    expect(searchCourses("nursing astronaut")).toEqual([]);
  });
  it("keeps exact all-word matches first", () => {
    const r = searchCourses("data science");
    expect(r[0]!.item.name).toBe("Master of Data Science");
  });
  it("marks how each match was made", () => {
    expect(searchCourses("nusing")[0]!.match.evidence.join()).toMatch(/typo/);
    expect(searchCourses("astronaut", ["nursing"]).some((x) => x.match.viaKeyword)).toBe(true);
    expect(searchCourses("lawyer")[0]!.match.evidence.join()).toMatch(/synonym/);
  });
  it("makes no typo guess on short words and keeps acronyms whole-word", () => {
    expect(searchCourses("ar")).toEqual([]);
    expect(searchCourses("sing")).toEqual([]);
  });
  it("ranks an exact match above a synonym match", () => {
    const occ = rankRecords(compileQuery("electrician"), corpus.occupations, occFields).map((r) => r.item);
    expect(occ[0]).toBe("Electricians");
    expect(occ).toContain("Electrical Engineers");
    const teacher = rankRecords(compileQuery("teacher"), corpus.occupations, occFields).map((r) => r.item);
    expect(teacher[0]).toBe("Primary School Teachers");
  });
  it("does not apply synonyms to provider or campus text", () => {
    const names = searchCourses("chef").map((r) => r.item.provider);
    expect(names).not.toContain("James Cook University");
    expect(searchCourses("chef")[0]!.item.name).toBe("Certificate III in Commercial Cookery");
  });
  it("does not let a phrase match through one of its own words", () => {
    const occ = rankRecords(compileQuery("software developer"), [...corpus.occupations, "Photographic Developers and Printers"], occFields).map((r) => r.item);
    expect(occ).toEqual(["Software and Applications Programmers"]);
  });
  it("finds IT courses for software developer", () => {
    expect(searchCourses("software developer").map((r) => r.item.name)).toContain("Bachelor of Information Technology");
  });
  it("matches a query of one place word on campus", () => {
    expect(searchCourses("Clayton").length).toBeGreaterThan(0);
  });
  it("names unmatched words and near matches for an empty result", () => {
    const q = compileQuery("nursing astronaut");
    const m = nearMisses(q, corpus.courses, courseFields, (c) => c.name);
    expect(m.unmatched).toEqual(["astronaut"]);
    expect(m.near).toContain("Bachelor of Nursing");
  });
  it("every synonym group carries a source and at least two terms", () => {
    for (const g of synonyms.groups) {
      expect(g.source.length).toBeGreaterThan(10);
      expect(g.terms.length).toBeGreaterThanOrEqual(2);
    }
  });
  it("empty query scores nothing out", () => {
    expect(scoreRecord(compileQuery(), courseFields(corpus.courses[0]!))?.matchAll).toBe(true);
  });
});

describe("miss set recall", () => {
  const top10 = (rows: { item: C }[]) => rows.slice(0, 10).map((r) => r.item.name);
  it("finds the expected course in the top 10 for every listed query", () => {
    const failed: string[] = [];
    for (const m of misses.courses) {
      const got = top10(searchCourses(m.query, (m as { keywords?: string[] }).keywords));
      for (const e of m.expect) if (!got.includes(e)) failed.push(`${m.query} -> ${e}`);
    }
    expect(failed).toEqual([]);
  });
  it("finds the expected occupation for every listed query", () => {
    const failed: string[] = [];
    for (const m of misses.occupations) {
      const got = rankRecords(compileQuery(m.query), corpus.occupations, occFields).slice(0, 10).map((r) => r.item);
      for (const e of m.expect) if (!got.includes(e)) failed.push(`${m.query} -> ${e}`);
    }
    expect(failed).toEqual([]);
  });
  it("returns nothing for the queries that must not match", () => {
    for (const q of misses.none) {
      expect(searchCourses(q)).toEqual([]);
      expect(rankRecords(compileQuery(q), corpus.occupations, occFields)).toEqual([]);
    }
  });
});
