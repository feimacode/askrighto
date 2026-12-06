import { z } from "zod";
import {
  inkview,
  inkviewResult,
  inkviewSource,
  tableMeta,
} from "./energy-common.js";
import { defineTool } from "../core/define-tool.js";
import {
  found,
  notFound,
  type Found,
  type Grounded,
} from "../core/grounded.js";
import { withIntl } from "../intl/index.js";
import { audienceLead, linkFor, pageLinkText, type PageLink } from "../courselinks/index.js";
import {
  compileQuery,
  nearMisses,
  rankRecords,
  scoreRecord,
  vocabulary,
  type CompiledQuery,
  type SearchField,
} from "../core/search/index.js";
import {
  CRICOS_SOURCE,
  FEE_LABEL,
  INTL_BROWSING_RULES,
  INTL_NO_ADVICE,
  INTL_NOTICE,
  INTL_READING_CHECKLIST,
  YEARLY_LABEL,
} from "../intl/notice.js";
import { LEVEL_GROUPS, SECTORS, type IntlCourse, type IntlData } from "../intl/types.js";

const base = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
  datasets: ["intl-courses"] as const,
} as const;

const aud = (n: number) => `AUD ${Math.round(n).toLocaleString("en-AU")}`;
const lower = (s: string | undefined) => (s ?? "").toLowerCase();

export { wordMatches } from "../core/search/index.js";
const withNotice = (t: string) => `${t}\n\n${INTL_NOTICE}`;

/** A short page-link tail for one search line: only a course page or a candidate is worth a line; the full text is on the course result. */
const linkTail = (c: IntlView) =>
  c.pageLink && (c.pageLink.precision === "course" || c.pageLink.precision === "candidate")
    ? ` Page link (${c.pageLink.precision === "course" ? "course page" : "possible course page, check it first"}, ${c.pageLink.audience}): ${c.pageLink.url}`
    : "";

/** Total fee over duration, only when both are published. */
export function yearlyFee(c: IntlCourse): number | undefined {
  return c.tuitionFeeTotal !== undefined && c.durationWeeks
    ? Math.round(c.tuitionFeeTotal / (c.durationWeeks / 52))
    : undefined;
}

export interface IntlView {
  cricosCode: string;
  name: string;
  provider: string;
  providerWebsite?: string;
  /**
   * The best link Ask Righto holds for this course, with how sure it is (precision), the audience it is for (international) and how to check
   * the page. Only a precision of "course" is the course's own page; "candidate" must be checked first; "search" and "provider" are not.
   */
  pageLink?: PageLink;
  level: string;
  sector: string;
  vetNationalCode?: string;
  field?: string;
  durationWeeks?: number;
  tuitionFeeTotal?: number;
  feeNote: string;
  yearlyFee?: number;
  yearlyFeeNote?: string;
  nonTuitionFee?: number;
  language?: string;
  workComponent?: boolean;
  expired: boolean;
  locations: string[];
  /** Search results only: which query words matched and how (exact, prefix, synonym, typo, keyword). */
  matchedOn?: string[];
  domesticCourseId?: string;
}

const SECTOR_LABEL: Record<string, string> = {
  higher_education: "higher education",
  vet: "vocational education and training (VET)",
  unset: "not stated in CRICOS",
};

function viewOf(d: IntlData, c: IntlCourse): IntlView {
  const p = d.providers.find((x) => x.id === c.providerId);
  const y = yearlyFee(c);
  const pageLink = linkFor({
    providerId: c.providerId,
    cricosCode: c.cricosCode,
    audience: "international",
    courseName: c.name,
    ...(p?.website ? { fallbackUrl: p.website, fallbackKind: "provider" as const } : {}),
  });
  return {
    cricosCode: c.cricosCode,
    name: c.name,
    provider: p?.name ?? c.providerId,
    ...(p?.website ? { providerWebsite: p.website } : {}),
    ...(pageLink ? { pageLink } : {}),
    level: c.level,
    sector: SECTOR_LABEL[c.sector ?? "unset"]!,
    ...(c.vetNationalCode ? { vetNationalCode: c.vetNationalCode } : {}),
    ...(c.field ? { field: c.field } : {}),
    ...(c.durationWeeks !== undefined
      ? { durationWeeks: c.durationWeeks }
      : {}),
    ...(c.tuitionFeeTotal !== undefined
      ? { tuitionFeeTotal: c.tuitionFeeTotal }
      : {}),
    feeNote:
      c.tuitionFeeTotal !== undefined
        ? `${FEE_LABEL}, file dated ${d.sourceDate.toISOString().slice(0, 10)}`
        : "Not published in CRICOS",
    ...(y !== undefined ? { yearlyFee: y, yearlyFeeNote: YEARLY_LABEL } : {}),
    ...(c.nonTuitionFee !== undefined
      ? { nonTuitionFee: c.nonTuitionFee }
      : {}),
    ...(c.language ? { language: c.language } : {}),
    ...(c.workComponent !== undefined
      ? { workComponent: c.workComponent }
      : {}),
    expired: c.expired,
    locations: c.locations.map((l) =>
      l.state ? `${l.campus} (${l.state})` : l.campus,
    ),
    ...(c.domesticCourseId ? { domesticCourseId: c.domesticCourseId } : {}),
  };
}

const okResult = <T extends object>(
  d: IntlData,
  data: T,
  warnings: string[] = [],
): Found<T & { notice: string }> =>
  found({
    data: { ...data, notice: INTL_NOTICE },
    source: { ...CRICOS_SOURCE },
    asOf: d.sourceDate,
    warnings,
  });

const expiredWarning = (v: IntlView) =>
  v.expired
    ? [`${v.name} (${v.cricosCode}) is marked as expired in CRICOS.`]
    : [];

function notInDataset(code: string): Grounded<never> {
  return notFound(
    "not_in_dataset",
    `No course with CRICOS code "${code}" is in the Ask Righto international index. Use search_international_courses to find the code.`,
    { cricosCode: code },
  );
}
const findByCode = (d: IntlData, code: string) =>
  d.courses.find(
    (c) => c.cricosCode.toLowerCase() === code.trim().toLowerCase(),
  );

type SearchArgs = {
  query?: string | undefined;
  keywords?: string[] | undefined;
  level?: string | undefined;
  sector?: string | undefined;
  field?: string | undefined;
  state?: string | undefined;
  campus?: string | undefined;
  provider?: string | undefined;
  maxTotalFee?: number | undefined;
  maxDurationWeeks?: number | undefined;
};
const FILTER_KEYS = ["query", "keywords", "level", "sector", "field", "state", "campus", "provider", "maxTotalFee", "maxDurationWeeks"] as const;

const placeCache = new WeakMap<IntlData, Set<string>>();
const placesOf = (d: IntlData) => {
  let v = placeCache.get(d);
  if (!v) {
    v = vocabulary(d.courses.flatMap((c) => c.locations.map((l) => l.campus)));
    placeCache.set(d, v);
  }
  return v;
};
const providerName = (d: IntlData, c: IntlCourse) => d.providers.find((p) => p.id === c.providerId)?.name ?? "";
function fieldsOf(d: IntlData, c: IntlCourse): SearchField[] {
  return [
    { name: "name", weight: 3, text: c.name },
    ...(c.field ? [{ name: "field", weight: 2, text: c.field }] : []),
    { name: "provider", weight: 1, text: providerName(d, c), synonyms: false },
    ...c.locations.map((l) => ({ name: "campus", weight: 1, text: l.campus, synonyms: false })),
  ];
}
function textQuery(d: IntlData, a: SearchArgs, useQuery = true, useKeywords = true): CompiledQuery {
  return compileQuery(useQuery ? a.query : undefined, useKeywords ? a.keywords : undefined, {
    isPlace: (w) => placesOf(d).has(w),
  });
}

/** The search filters as a pure function, so a thin result can be re-run with one filter left out. */
function applyFilters(d: IntlData, a: SearchArgs, skip: readonly string[] = []): IntlCourse[] {
  const on = (k: (typeof FILTER_KEYS)[number]) => a[k] !== undefined && !skip.includes(k);
  const prov = (c: IntlCourse) => lower(d.providers.find((p) => p.id === c.providerId)?.name);
  const q = textQuery(d, a, on("query"), on("keywords"));
  let list = d.courses.filter((c) => !c.expired);
  if (!q.empty) list = list.filter((c) => scoreRecord(q, fieldsOf(d, c)) !== undefined);
  if (on("level")) list = list.filter((c) => c.levelGroup === a.level);
  if (on("sector")) list = list.filter((c) => c.sector === a.sector);
  if (on("field")) list = list.filter((c) => lower(c.field).includes(lower(a.field)));
  if (on("state"))
    list = list.filter((c) => c.locations.some((l) => l.state.toLowerCase() === a.state!.toLowerCase()));
  if (on("campus")) list = list.filter((c) => c.locations.some((l) => lower(l.campus).includes(lower(a.campus))));
  if (on("provider")) list = list.filter((c) => prov(c).includes(lower(a.provider)));
  if (on("maxDurationWeeks"))
    list = list.filter((c) => c.durationWeeks !== undefined && c.durationWeeks <= a.maxDurationWeeks!);
  if (on("maxTotalFee"))
    list = list.filter((c) => c.tuitionFeeTotal !== undefined && c.tuitionFeeTotal <= a.maxTotalFee!);
  return list;
}

function thinHelp(d: IntlData, a: SearchArgs): ThinHelp {
  const given = FILTER_KEYS.filter((k) => a[k] !== undefined && a[k] !== "");
  const relax = given
    .map((filter) => ({ filter, matchesIfDropped: applyFilters(d, a, [filter]).length }))
    .sort((x, y) => y.matchesIfDropped - x.matchesIfDropped || x.filter.localeCompare(y.filter));
  const wide = applyFilters(d, a, ["level", "sector"]);
  const tally = (key: (c: IntlCourse) => string | undefined) => {
    const out: Record<string, number> = {};
    for (const c of wide) {
      const k = key(c) ?? "not stated";
      out[k] = (out[k] ?? 0) + 1;
    }
    return out;
  };
  return { relax, byLevel: tally((c) => c.levelGroup), bySector: tally((c) => c.sector) };
}

const thinText = (t: ThinHelp): string[] => {
  const best = t.relax.filter((r) => r.matchesIfDropped > 0).slice(0, 3);
  const fmt = (o: Record<string, number>) =>
    Object.entries(o)
      .sort((x, y) => y[1] - x[1])
      .map(([k, v]) => `${k} ${v}`)
      .join(", ") || "none";
  return [
    best.length
      ? `Few matches. Dropping one filter would find more: ${best.map((r) => `${r.filter} (${r.matchesIfDropped} courses)`).join("; ")}. Offer the student the one that matters least to them.`
      : "Few matches, and dropping any single filter finds none: the words in the query may not appear in a course or provider name. Try other words.",
    `Courses matching the other filters, by level: ${fmt(t.byLevel)}. By sector: ${fmt(t.bySector)}.`,
  ];
};

// ---------------------------------------------------------------- search_international_courses
interface SearchData {
  total: number;
  returned: number;
  nextCursor?: string;
  matchesWithoutPublishedFee: number;
  notes: string[];
  /** Only on a thin result: where else the search would find courses. */
  thin?: ThinHelp;
  courses: IntlView[];
  notice: string;
}

/** A search with this many matches or fewer is thin: counts and the filter to relax are added. */
const THIN_MAX = 3;
interface ThinHelp {
  /** For each filter given, how many courses would match if only that filter were dropped. Best first. */
  relax: { filter: string; matchesIfDropped: number }[];
  /** With level and sector left out, how many courses match the other filters. */
  byLevel: Record<string, number>;
  bySector: Record<string, number>;
}

export const searchIntlCourses = defineTool({
  name: "search_international_courses",
  title: "Search courses for international students",
  description:
    "Finds higher-education and VET courses (degrees, diplomas, advanced diplomas and Certificate I to IV) registered for international (overseas, student visa) students in Australia (CRICOS), for people applying from overseas or already in Australia and thinking of switching course, by name or keyword (filler words like 'degree' are ignored, and synonyms and one-letter typos are matched; pass other words for the same thing in keywords), level, field, state, campus, provider, maximum total tuition fee and maximum duration. Fees are indicative, as published in CRICOS, and some courses have none published. Expired courses are left out. It gives course facts only, no visa, migration, age or welfare advice. School courses, non-award courses and short courses are not covered.",
  inputSchema: z.object({
    query: z
      .string()
      .max(100)
      .optional()
      .describe("Part of a course or provider name, e.g. data science. Every content word must match; filler like 'degree' and place words are never required"),
    keywords: z
      .array(z.string().max(40))
      .max(8)
      .optional()
      .describe("Other words for the same thing, to widen the search: synonyms and related terms the user did not type, e.g. [\"medicine\"] for a query of doctor"),
    level: z.enum(LEVEL_GROUPS).optional().describe("Course level"),
    sector: z
      .enum(SECTORS)
      .optional()
      .describe("higher_education or vet (diplomas with no stated sector match neither)"),
    field: z
      .string()
      .max(60)
      .optional()
      .describe("Field of education, e.g. information technology"),
    state: z
      .string()
      .max(3)
      .optional()
      .describe("State or territory code, e.g. VIC"),
    campus: z
      .string()
      .max(60)
      .optional()
      .describe("Campus or city, e.g. Parkville"),
    provider: z
      .string()
      .max(80)
      .optional()
      .describe("Provider name, e.g. Test University"),
    maxTotalFee: z
      .number()
      .min(0)
      .max(1_000_000)
      .optional()
      .describe(
        "Maximum total tuition fee in AUD; courses with no published fee are not counted as under it",
      ),
    maxDurationWeeks: z
      .number()
      .int()
      .min(1)
      .max(1000)
      .optional()
      .describe("Maximum duration in weeks"),
    limit: z
      .number()
      .int()
      .min(1)
      .max(50)
      .optional()
      .describe("Courses to return, default 20"),
    cursor: z
      .string()
      .max(10)
      .optional()
      .describe("Cursor from a previous result"),
  }),
  ...base,
  meta: tableMeta("listings"),
  handler: (a) =>
    withIntl<SearchData>((d) => {
      let list = applyFilters(d, a, ["maxTotalFee"]); // the fee filter is applied below, with its notes
      const notes: string[] = [];
      let withoutFee = 0;
      if (a.maxTotalFee !== undefined) {
        withoutFee = list.filter((c) => c.tuitionFeeTotal === undefined).length;
        list = list.filter(
          (c) =>
            c.tuitionFeeTotal !== undefined &&
            c.tuitionFeeTotal <= a.maxTotalFee!,
        );
        notes.push(
          `Only courses with a published total tuition fee at or below ${aud(a.maxTotalFee)} are shown. ${withoutFee} other matching course(s) have no published fee and are not counted.`,
        );
      } else
        withoutFee = list.filter((c) => c.tuitionFeeTotal === undefined).length;
      if (a.maxDurationWeeks !== undefined)
        notes.push(
          "Courses with no published duration are left out of the duration filter.",
        );
      if (list.length === 0) {
        const thin = thinHelp(d, a);
        const q = textQuery(d, a);
        const miss = q.empty
          ? { unmatched: [] as string[], near: [] as string[] }
          : nearMisses(q, d.courses.filter((c) => !c.expired), (c) => fieldsOf(d, c), (c) => c.name);
        const help = [
          miss.unmatched.length ? ` No course name, field, provider or campus matched: ${miss.unmatched.join(", ")}. Try other words for it, or pass them in keywords.` : "",
          miss.near.length ? ` Near matches on part of the query: ${miss.near.join("; ")}.` : "",
        ].join("");
        return notFound(
          "not_in_dataset",
          `No international courses in the Ask Righto index match those filters. Try fewer filters. ${thinText(thin).join(" ")}${help}`,
          {
            thin,
            filters: {
              query: a.query,
              level: a.level,
              sector: a.sector,
              field: a.field,
              state: a.state,
              campus: a.campus,
              provider: a.provider,
            },
          },
        );
      }
      list = [...list].sort(
        (x, y) =>
          x.name.localeCompare(y.name) ||
          x.cricosCode.localeCompare(y.cricosCode),
      );
      const q = textQuery(d, a);
      const ranked = q.empty ? list.map((item) => ({ item, match: undefined })) : rankRecords(q, list, (c) => fieldsOf(d, c));
      list = ranked.map((r) => r.item);
      const evidence = new Map(ranked.map((r) => [r.item.cricosCode + "|" + r.item.providerId, r.match?.evidence ?? []]));
      const limit = a.limit ?? 20;
      const start = a.cursor ? Math.max(0, parseInt(a.cursor, 10) || 0) : 0;
      const page = list.slice(start, start + limit);
      const seen = new Set<string>();
      const repeated = page.some((c) => {
        const k = `${c.providerId}|${lower(c.name)}|${c.tuitionFeeTotal ?? ""}`;
        const dup = seen.has(k);
        seen.add(k);
        return dup;
      });
      if (repeated)
        notes.push(
          "Some rows share a course name, provider and fee. CRICOS registers a course more than once (for example for different campuses or intakes), so they have different CRICOS codes; they are shown separately.",
        );
      const thin = list.length <= THIN_MAX ? thinHelp(d, a) : undefined;
      if (thin) notes.push(...thinText(thin));
      const next =
        start + limit < list.length ? String(start + limit) : undefined;
      return okResult(d, {
        total: list.length,
        ...(thin ? { thin } : {}),
        returned: page.length,
        ...(next ? { nextCursor: next } : {}),
        matchesWithoutPublishedFee: withoutFee,
        notes,
        courses: page.map((c) => {
          const ev = evidence.get(c.cricosCode + "|" + c.providerId) ?? [];
          return { ...viewOf(d, c), ...(ev.length ? { matchedOn: ev.slice(0, 4) } : {}) };
        }),
        outcome: "results",
      }) as unknown as Found<SearchData>;
    }),
  render: (d) =>
    withNotice(
      [
        `${d.returned} of ${d.total} courses, best text match first, then by course name. ${d.matchesWithoutPublishedFee === 0 ? "Every matching course has a published fee." : `${d.matchesWithoutPublishedFee} of the matching courses have no published fee.`}`,
        ...d.notes,
        ...d.courses.map(
          (c) =>
            `- ${c.name}, ${c.provider} (${c.level}). CRICOS ${c.cricosCode}. ${c.durationWeeks ? `${c.durationWeeks} weeks. ` : "Duration not published. "}${c.tuitionFeeTotal !== undefined ? `Total tuition fee ${aud(c.tuitionFeeTotal)} (${c.feeNote}). ` : "Tuition fee not published. "}${c.locations.length ? `Locations: ${c.locations.join(", ")}.` : "Locations not published."}${linkTail(c)}`,
        ),
        d.nextCursor ? `More results: cursor ${d.nextCursor}.` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ),
  decorate: (result) =>
    inkviewResult(
      result,
      () => {
        const r = result as Found<SearchData>;
        const clip = (t: string, n: number) =>
          t.length > n ? `${t.slice(0, n - 1)}…` : t;
        // One card per course, in the order returned (course name, not a ranking). Fees are CRICOS's own, labelled indicative.
        return inkview.listings(
          {
            title: "Courses for international students",
            kind: "service",
            caption: INTL_NOTICE,
            listings: r.data.courses.map((c) => ({
              id: c.cricosCode,
              title: clip(c.name, 160),
              badges: [clip(c.level, 24), `CRICOS ${c.cricosCode}`],
              ...(c.tuitionFeeTotal !== undefined
                ? {
                    price: {
                      amount: c.tuitionFeeTotal,
                      currency: "AUD",
                      unit: "total" as const,
                    },
                    priceNote: "indicative total tuition fee (CRICOS)",
                  }
                : { priceNote: "tuition fee not published" }),
              detail: clip(
                `${c.provider}. ${c.durationWeeks ? `${c.durationWeeks} weeks.` : "Duration not published."} ${c.locations.length ? `Locations: ${c.locations.join(", ")}.` : "Locations not published."}`,
                300,
              ),
              ...(c.providerWebsite && /^https?:\/\//.test(c.providerWebsite)
                ? { url: c.providerWebsite }
                : {}),
            })),
            source: inkviewSource(r),
          } as never,
          { limit: 20 },
        );
      },
      { rowsKey: "courses", maxRows: 20 },
    ),
});

// ---------------------------------------------------------------- get_international_course
const courseMarkdown = (v: IntlView) =>
  [
    v.pageLink ? audienceLead(v.pageLink) : "",
    `${v.name}, ${v.provider}. CRICOS course code ${v.cricosCode}.${v.expired ? " This course is marked as expired in CRICOS." : ""}`,
    `Level: ${v.level}. Sector: ${v.sector}.${v.vetNationalCode ? ` VET National Code: ${v.vetNationalCode}.` : ""}${v.field ? ` Field of education: ${v.field}.` : ""}`,
    v.durationWeeks
      ? `Duration: ${v.durationWeeks} weeks.`
      : "Duration: not published.",
    v.tuitionFeeTotal !== undefined
      ? `Total tuition fee: ${aud(v.tuitionFeeTotal)} (${v.feeNote}).`
      : "Total tuition fee: not published in CRICOS.",
    v.yearlyFee !== undefined
      ? `Yearly fee ${aud(v.yearlyFee)} (${v.yearlyFeeNote}).`
      : "",
    v.nonTuitionFee !== undefined
      ? `Non-tuition fees: ${aud(v.nonTuitionFee)} (${FEE_LABEL}).`
      : "",
    v.language ? `Language of instruction: ${v.language}.` : "",
    v.workComponent !== undefined
      ? `Work component: ${v.workComponent ? "yes" : "no"}.`
      : "",
    v.locations.length
      ? `Locations: ${v.locations.join(", ")}.`
      : "Locations: not published.",
    v.providerWebsite ? `Provider website: ${v.providerWebsite}.` : "",
    v.pageLink ? `Page link: ${pageLinkText(v.pageLink)}` : "",
    v.domesticCourseId
      ? `Also in the domestic index as ${v.domesticCourseId}.`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

export const getIntlCourse = defineTool({
  name: "get_international_course",
  title: "Show one course for international students",
  description:
    "Shows one CRICOS-registered course: provider, level, duration, indicative tuition fee, non-tuition fees, language, work component, locations and the provider's website, each as published, with 'not published' where CRICOS has nothing. Use a CRICOS course code from search_international_courses. English requirements and entry requirements are not held; use get_international_entry_checklist.",
  inputSchema: z.object({
    cricosCode: z
      .string()
      .max(20)
      .describe("CRICOS course code from search_international_courses"),
  }),
  ...base,
  meta: tableMeta("entity_card"),
  handler: (a) =>
    withIntl<IntlView & { notice: string; outcome: string }>((d) => {
      const c = findByCode(d, a.cricosCode);
      if (!c) return notInDataset(a.cricosCode);
      const v = viewOf(d, c);
      return okResult(
        d,
        {
          ...v,
          outcome:
            v.tuitionFeeTotal !== undefined && v.durationWeeks
              ? "complete"
              : "partial",
        },
        expiredWarning(v),
      ) as unknown as Found<IntlView & { notice: string; outcome: string }>;
    }),
  render: (v) => withNotice(courseMarkdown(v)),
  decorate: (result) =>
    inkviewResult(result, () => {
      const r = result as Found<IntlView>;
      const v = r.data;
      return inkview.entityCard({
        name: v.name,
        kind: "organization",
        tagline: `${v.provider}, ${v.level}`,
        description: `CRICOS ${v.cricosCode}${v.expired ? " (expired)" : ""}`,
        facts: [
          {
            label: "Duration",
            value: v.durationWeeks
              ? `${v.durationWeeks} weeks`
              : "Not published",
          },
          {
            label: "Tuition fee (indicative)",
            value:
              v.tuitionFeeTotal !== undefined
                ? aud(v.tuitionFeeTotal)
                : "Not published",
          },
          ...(v.yearlyFee !== undefined
            ? [{ label: "Yearly (calculated)", value: aud(v.yearlyFee) }]
            : []),
          ...(v.nonTuitionFee !== undefined
            ? [{ label: "Non-tuition fees", value: aud(v.nonTuitionFee) }]
            : []),
          ...(v.language
            ? [{ label: "Language", value: v.language.slice(0, 200) }]
            : []),
          {
            label: "Locations",
            value: (v.locations.join(", ") || "Not published").slice(0, 200),
          },
        ],
        links: v.providerWebsite
          ? [{ label: "Provider website", url: v.providerWebsite }]
          : [],
        source: inkviewSource(r),
      });
    }),
});

// ---------------------------------------------------------------- compare_international_courses
interface CompareData {
  courses: IntlView[];
  notice: string;
}
const CMP = [
  "Provider",
  "Level",
  "Duration",
  "Total tuition fee (indicative)",
  "Yearly fee (calculated)",
  "Non-tuition fees",
  "Locations",
];
const cell = (v: IntlView, i: number): string =>
  [
    v.provider,
    v.level,
    v.durationWeeks ? `${v.durationWeeks} weeks` : "Not published",
    v.tuitionFeeTotal !== undefined ? aud(v.tuitionFeeTotal) : "Not published",
    v.yearlyFee !== undefined
      ? aud(v.yearlyFee)
      : "Not shown: needs a published fee and duration",
    v.nonTuitionFee !== undefined ? aud(v.nonTuitionFee) : "Not published",
    v.locations.join(", ") || "Not published",
  ][i]!;

export const compareIntlCourses = defineTool({
  name: "compare_international_courses",
  title: "Compare courses for international students",
  description:
    "Shows two to five CRICOS-registered courses side by side on the same published fields: provider, level, duration, indicative tuition fee, a calculated yearly fee (only when fee and duration are both published) and locations. It does not pick a winner.",
  inputSchema: z.object({
    cricosCodes: z
      .array(z.string().max(20))
      .min(1)
      .max(12)
      .describe("Two to five CRICOS course codes from search_international_courses"),
  }),
  ...base,
  meta: tableMeta("comparison"),
  handler: (a) =>
    withIntl<CompareData>((d) => {
      if (a.cricosCodes.length < 2 || a.cricosCodes.length > 5)
        return notFound(
          "needs_input",
          "Compare two to five courses; at most five can be compared at once.",
        );
      const views: IntlView[] = [];
      for (const code of a.cricosCodes) {
        const c = findByCode(d, code);
        if (!c) return notInDataset(code);
        views.push(viewOf(d, c));
      }
      return okResult(
        d,
        { courses: views },
        views.flatMap(expiredWarning),
      ) as unknown as Found<CompareData>;
    }),
  render: (d) =>
    withNotice(
      [
        `| | ${d.courses.map((c) => `${c.name} (${c.cricosCode})`).join(" | ")} |`,
        `|---|${d.courses.map(() => "---").join("|")}|`,
        ...CMP.map(
          (label, i) =>
            `| ${label} | ${d.courses.map((c) => cell(c, i).replace(/\|/g, "/")).join(" | ")} |`,
        ),
        `Yearly fee is ${YEARLY_LABEL}.`,
      ].join("\n"),
    ),
  decorate: (result) =>
    inkviewResult(result, () => {
      const r = result as Found<CompareData>;
      return inkview.comparison({
        title: "Course comparison (no winner is picked)",
        items: r.data.courses.map((c) => ({
          name: c.name.slice(0, 80),
          subtitle: c.provider.slice(0, 120),
          ...(c.providerWebsite ? { url: c.providerWebsite } : {}),
        })),
        criteria: CMP,
        values: r.data.courses.map((c) =>
          CMP.map((_, i) => cell(c, i).slice(0, 200)),
        ),
        source: inkviewSource(r),
      });
    }),
});

// ---------------------------------------------------------------- get_international_entry_checklist
interface ChecklistData {
  cricosCode: string;
  name: string;
  provider: string;
  providerWebsite?: string;
  pageLink?: PageLink;
  message: string;
  readingChecklist: readonly string[];
  browsingRules: string;
  noAdvice: string;
  outcome: string;
  notice: string;
}

export const checkIntlEntryChecklist = defineTool({
  name: "get_international_entry_checklist",
  title: "What to read on the provider's page",
  description:
    "For one CRICOS course, returns the provider's website and a reading checklist (English language requirement, entry requirements by country, intake dates, provider-listed fee and scholarships). Ask Righto holds none of those facts and does not fetch pages: the user's own browsing assistant can read the provider's page on the user's behalf and quote it with the link and time. Gives no visa or migration advice.",
  inputSchema: z.object({
    cricosCode: z
      .string()
      .max(20)
      .describe("CRICOS course code from search_international_courses"),
  }),
  ...base,
  handler: (a) =>
    withIntl<ChecklistData>((d) => {
      const c = findByCode(d, a.cricosCode);
      if (!c) return notInDataset(a.cricosCode);
      const v = viewOf(d, c);
      return okResult(d, {
        cricosCode: v.cricosCode,
        name: v.name,
        provider: v.provider,
        ...(v.providerWebsite ? { providerWebsite: v.providerWebsite } : {}),
        ...(v.pageLink ? { pageLink: v.pageLink } : {}),
        message: v.providerWebsite
          ? "Ask Righto holds no English, entry-requirement, intake or scholarship facts for this course. Read them on the provider's website."
          : "Ask Righto holds no English, entry-requirement, intake or scholarship facts for this course, and CRICOS lists no website for the provider. Search for the provider's own international student page.",
        readingChecklist: INTL_READING_CHECKLIST,
        browsingRules: INTL_BROWSING_RULES,
        noAdvice: INTL_NO_ADVICE,
        outcome: "checklist",
      }) as unknown as Found<ChecklistData>;
    }),
  render: (d) =>
    withNotice(
      [
        d.pageLink ? audienceLead(d.pageLink) : "",
        `${d.name}, ${d.provider} (CRICOS ${d.cricosCode}).`,
        d.message,
        d.providerWebsite ? `Provider website: ${d.providerWebsite}` : "",
        d.pageLink ? `Page link: ${pageLinkText(d.pageLink)}` : "",
        "Reading checklist:",
        ...d.readingChecklist.map((x) => `- ${x}`),
        d.browsingRules,
        d.noAdvice,
      ]
        .filter(Boolean)
        .join("\n"),
    ),
});
