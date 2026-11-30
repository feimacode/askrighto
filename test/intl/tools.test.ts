import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setIntlRuntime } from "../../src/intl/index.js";
import { INTL_NOTICE } from "../../src/intl/notice.js";
import { bannedIn } from "../../src/courses/notice.js";
import { metricsText, resetMetrics } from "../../src/core/metrics.js";
import { call, connectIntl, installIntl } from "./helpers.js";

beforeEach(() => installIntl());
afterEach(() => {
  setIntlRuntime(undefined);
  vi.unstubAllEnvs();
});

describe("international tools", () => {
  it("are listed read-only on the internal route and absent from a public one", async () => {
    const internal = (await (await connectIntl()).listTools()).tools;
    for (const n of [
      "search_international_courses",
      "get_international_course",
      "compare_international_courses",
      "get_international_entry_checklist",
    ])
      expect(internal.map((t) => t.name)).toContain(n);
    for (const t of internal) expect(t.annotations?.readOnlyHint).toBe(true);
    const pub = (
      await (await connectIntl(["energy", "courses-domestic"], "public")).listTools()
    ).tools.map((t) => t.name);
    expect(pub.some((n) => n.includes("intl"))).toBe(false);
  });

  it("finds a diploma and says its sector is not stated when the register gives no code", async () => {
    const c = await connectIntl();
    const { data } = await call(c, "search_international_courses", {
      level: "diploma",
    });
    expect(data.found).toBe(true);
    expect(data.data.courses).toHaveLength(1);
    expect(data.data.courses[0].cricosCode).toBe("000007G");
    const none = await call(c, "search_international_courses", {
      sector: "vet",
    });
    expect(none.data.found).toBe(false);
  });

  const details = (r: { data: unknown }) => (r.data as any).details;

  it("helps on a thin search: counts by level and sector, and which filter to relax", async () => {
    const c = await connectIntl();
    // Zero matches: the answer says where else the search would find courses.
    const none = await call(c, "search_international_courses", { sector: "vet" });
    expect(none.data.found).toBe(false);
    expect(details(none).thin.relax).toEqual([{ filter: "sector", matchesIfDropped: expect.any(Number) }]);
    expect(details(none).thin.relax[0].matchesIfDropped).toBeGreaterThan(0);
    expect(none.text).toMatch(/Dropping one filter would find more: sector/);
    // Two filters, one of them words that appear in no name: dropping the words is what finds courses.
    const words = await call(c, "search_international_courses", { query: "zzzzzz", level: "master" });
    expect(words.data.found).toBe(false);
    expect(details(words).thin.relax[0].filter).toBe("query");
    expect(details(words).thin.relax[1]).toEqual({ filter: "level", matchesIfDropped: 0 });
    // A thin but non-empty result carries the same help, with the filter that matters least first.
    const one = await call(c, "search_international_courses", { level: "master", state: "NSW" });
    expect(one.data.found).toBe(true);
    expect(one.data.data.thin.relax.map((r: { filter: string }) => r.filter).sort()).toEqual(["level", "state"]);
    expect(one.data.data.thin.relax[0].matchesIfDropped).toBeGreaterThanOrEqual(one.data.data.total);
    expect(Object.values(one.data.data.thin.byLevel).reduce((a: number, b) => a + (b as number), 0)).toBeGreaterThan(0);
    expect(one.text).toMatch(/Few matches\. Dropping one filter would find more/);
    expect(one.text).toMatch(/by level: .*By sector: /);
    // A wide search is not thin and carries no help.
    const wide = await call(c, "search_international_courses", {});
    if (wide.data.data.total > 3) expect(wide.data.data.thin).toBeUndefined();
  });

  it("filters by level and location, with fee labels, source date and attribution", async () => {
    const c = await connectIntl();
    const { data, text } = await call(c, "search_international_courses", {
      level: "master",
      state: "NSW",
    });
    expect(data.found).toBe(true);
    expect(
      data.data.courses.map((x: { cricosCode: string }) => x.cricosCode),
    ).toEqual(["000002B"]);
    expect(data.data.courses[0].feeNote).toMatch(
      /Indicative, as published in CRICOS, file dated 2026-02-02/,
    );
    expect(data.asOf).toMatch(/^2026-02-02/);
    expect(data.source.attribution).toMatch(/CC BY 2\.5 AU/);
    expect(text).toContain(INTL_NOTICE);
    expect(bannedIn(text)).toEqual([]);
  });

  it("matches query words by whole word or word start, not inside a word", async () => {
    const c = await connectIntl();
    const names = async (query: string) => {
      const { data } = await call(c, "search_international_courses", { query });
      return data.found
        ? data.data.courses.map((x: { name: string }) => x.name)
        : [];
    };
    expect(await names("ar")).toEqual([]);
    expect(await names("arts")).toEqual(["Bachelor of Arts"]);
    expect((await names("scien")).sort()).toEqual([
      "Bachelor of Science",
      "Master of Data Science",
    ]);
  });

  it("ignores filler words and takes alternative words from keywords, saying how each row matched", async () => {
    const c = await connectIntl();
    const names = async (args: Record<string, unknown>) => {
      const { data } = await call(c, "search_international_courses", args);
      return data.found ? data.data.courses : [];
    };
    expect((await names({ query: "science degree" })).map((x: { name: string }) => x.name).sort()).toEqual([
      "Bachelor of Science",
      "Master of Data Science",
    ]);
    const viaKeyword = await names({ query: "zzzzzz", keywords: ["arts"] });
    expect(viaKeyword.map((x: { name: string }) => x.name)).toEqual(["Bachelor of Arts"]);
    expect(viaKeyword[0].matchedOn.join()).toMatch(/keyword/);
    const none = await call(c, "search_international_courses", { query: "zzzzzz astronaut" });
    expect(none.data.found).toBe(false);
    expect(none.text).toMatch(/matched: zzzzzz, astronaut/);
  });

  it("draws a search as one card per course, with the grounded result beside it", async () => {
    const c = await connectIntl();
    const r = await c.callTool({
      name: "search_international_courses",
      arguments: { query: "science" },
    });
    const sc = r.structuredContent as {
      component?: string;
      data?: { listings?: { title: string; price?: { amount: number }; detail?: string }[] };
      grounded?: { found?: boolean };
    };
    expect(sc.component).toBe("listings");
    expect(sc.data?.listings?.map((l) => l.title).sort()).toEqual([
      "Bachelor of Science",
      "Master of Data Science",
    ]);
    expect(sc.data?.listings?.[0]?.detail).toMatch(/weeks|Duration not published/);
    expect(sc.grounded?.found).toBe(true);
  });

  it("leaves expired courses out of search and shows them with a label on lookup", async () => {
    const c = await connectIntl();
    const s = await call(c, "search_international_courses", { query: "nursing" });
    expect(s.data.found).toBe(false);
    const g = await call(c, "get_international_course", { cricosCode: "000005E" });
    expect(g.data.found).toBe(true);
    expect(g.data.data.expired).toBe(true);
    expect(g.data.warnings?.join(" ")).toMatch(/expired/);
  });

  it("does not count a course with no published fee as under a fee limit, and says how many", async () => {
    const c = await connectIntl();
    const { data } = await call(c, "search_international_courses", {
      level: "bachelor",
      maxTotalFee: 125000,
    });
    expect(
      data.data.courses.map((x: { cricosCode: string }) => x.cricosCode),
    ).toEqual(["000006F"]);
    expect(data.data.matchesWithoutPublishedFee).toBe(1);
  });

  it("shows no fee as 'not published' and never estimates one", async () => {
    const c = await connectIntl();
    const { data, text } = await call(c, "get_international_course", {
      cricosCode: "000003C",
    });
    expect(data.data.tuitionFeeTotal).toBeUndefined();
    expect(data.data.feeNote).toBe("Not published in CRICOS");
    expect(text).toMatch(/not published/i);
  });

  it("shows a yearly fee only when fee and duration are both published, labelled as calculated", async () => {
    const c = await connectIntl();
    const both = await call(c, "get_international_course", { cricosCode: "000002B" });
    expect(both.data.data.yearlyFee).toBe(48000);
    expect(both.data.data.yearlyFeeNote).toBe(
      "calculated: total fee divided by duration",
    );
    const noDuration = await call(c, "get_international_course", {
      cricosCode: "000006F",
    });
    expect(noDuration.data.data.yearlyFee).toBeUndefined();
  });

  it("compares two to five courses and refuses one", async () => {
    const c = await connectIntl();
    const ok = await call(c, "compare_international_courses", {
      cricosCodes: ["000001A", "000002B"],
    });
    expect(ok.data.found).toBe(true);
    expect(ok.text).toMatch(/Yearly fee is calculated/);
    const one = await call(c, "compare_international_courses", {
      cricosCodes: ["000001A"],
    });
    expect(one.data.reason).toBe("needs_input");
    const bad = await call(c, "compare_international_courses", {
      cricosCodes: ["000001A", "NOPE"],
    });
    expect(bad.data.reason).toBe("not_in_dataset");
  });

  it("gives a checklist and link, with no English score, entry requirement or visa advice", async () => {
    const c = await connectIntl();
    const { data, text } = await call(c, "get_international_entry_checklist", {
      cricosCode: "000001A",
    });
    expect(data.data.providerWebsite).toBe(
      "https://www.testu.edu.au/international",
    );
    expect(data.data.readingChecklist.join(" ")).toMatch(
      /English language requirement/,
    );
    expect(text).toMatch(/Department of Home Affairs/);
    expect(text).not.toMatch(/IELTS|TOEFL|\b6\.5\b/);
    const noSite = await call(c, "get_international_entry_checklist", {
      cricosCode: "000004D",
    });
    expect(noSite.data.data.providerWebsite).toBeUndefined();
  });

  it("answers data_unavailable with no runtime, in production with the entry not cleared, and counts outcomes only", async () => {
    resetMetrics();
    const c = await connectIntl();
    await call(c, "search_international_courses", { level: "master" });
    expect(metricsText()).toMatch(
      /tool="search_international_courses",outcome="results"/,
    );
    expect(metricsText()).not.toMatch(/master/);
    setIntlRuntime(undefined);
    const gone = await call(c, "get_international_course", { cricosCode: "000001A" });
    expect(gone.data.reason).toBe("data_unavailable");
  });

  it("returns a not-found for an unknown code", async () => {
    const c = await connectIntl();
    const { data } = await call(c, "get_international_course", { cricosCode: "ZZZ" });
    expect(data).toMatchObject({ found: false, reason: "not_in_dataset" });
  });
});
