import { z } from "zod";
import { defineTool } from "../core/define-tool.js";
import { found, notFound, type Grounded } from "../core/grounded.js";
import { courseFields, findCourse, placesOf, rankCourses } from "../courses/catalogue.js";
import { compileQuery, nearMisses } from "../core/search/index.js";
import { withCatalogue } from "../courses/index.js";
import { AGGREGATE_NOTICE } from "../courses/notice.js";
import {
  COMPARABILITY_NOTICE,
  SOURCES,
  STATE_INFO,
  STATES,
  TOPICS,
  UNVERIFIED_WARNING,
  sourcesFor,
  type SourceEntry,
  type StateInfo,
} from "../courses/sources.js";
import { REGIONS } from "../courses/types.js";
import {
  COURSE_DATASETS,
  courseFound,
  courseLine,
  detailMarkdown,
  detailOf,
  notInIndex,
  viewOf,
  withNotice,
  type CourseDetail,
  type CourseView,
} from "./course-common.js";

const base = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
  datasets: COURSE_DATASETS,
} as const;

// ---------------------------------------------------------------- search_domestic_courses
interface SearchData {
  total: number;
  returned: number;
  nextCursor?: string;
  courses: CourseView[];
  notes: string[];
  notice: string;
}

export const searchCourses = defineTool({
  name: "search_domestic_courses",
  title: "Search university courses",
  description:
    "For adults (parents, careers advisers and applicants aged 18 or over). Finds undergraduate courses in the CRICOS index by name or keyword (filler words like 'degree' are ignored, place words rank campus matches, and synonyms and one-letter typos are matched; pass other words for the same thing in keywords), university, campus and state group. Returns the course, university, campuses, duration, CRICOS code and the university's own link. It holds no entry figures or prerequisites: the assistant reads those from the university's page. Domestic-only courses may be missing because CRICOS lists courses registered for international students.",
  inputSchema: z.object({
    query: z.string().max(100).optional().describe("Part of a course name or a keyword, e.g. nursing. Every content word must match; filler like 'degree' and place words are never required"),
    keywords: z
      .array(z.string().max(40))
      .max(8)
      .optional()
      .describe("Other words for the same thing, to widen the search: synonyms and related terms the user did not type, e.g. [\"medicine\"] for a query of doctor"),
    university: z.string().max(80).optional().describe("University name or short name, e.g. RMIT or Monash"),
    campus: z.string().max(60).optional().describe("Campus or location, e.g. Clayton"),
    region: z
      .enum(REGIONS)
      .optional()
      .describe("vic (VTAC universities), nsw-act (UAC universities) or qld (QTAC universities). Leave out to search all"),
    limit: z.number().int().min(1).max(50).optional().describe("Courses to return, default 20"),
    cursor: z.string().max(10).optional().describe("Cursor from a previous result"),
  }),
  ...base,
  handler: (a) =>
    withCatalogue<SearchData>((cat) => {
      const ranked = rankCourses(cat, a);
      const list = ranked.map((r) => r.course);
      if (list.length === 0) {
        const q = compileQuery(a.query, a.keywords, { isPlace: (w) => placesOf(cat).has(w) });
        const miss = q.empty
          ? { unmatched: [], near: [] as string[] }
          : nearMisses(q, cat.courses, (c) => courseFields(cat, c), (c) => c.name);
        const help = [
          miss.unmatched.length ? ` No course name, university or campus matched: ${miss.unmatched.join(", ")}. Try other words for it, or pass them in keywords.` : "",
          miss.near.length ? ` Near matches on part of the query: ${miss.near.join("; ")}.` : "",
        ].join("");
        const prov = a.university
          ? cat.providers.find((p) =>
              p.name.toLowerCase().includes(a.university!.toLowerCase()),
            )
          : undefined;
        return notFound(
          "not_in_dataset",
          `No course in the Ask Righto CRICOS index matches those filters. CRICOS lists courses registered for international students, so a domestic-only course can be missing. Try fewer filters, or give the user the university's own course search.${prov ? ` For ${prov.name}: ${prov.searchUrl ?? prov.coursesUrl}` : ""}${help}`,
          { filters: { query: a.query, university: a.university, campus: a.campus } },
        );
      }
      const limit = a.limit ?? 20;
      const start = a.cursor ? Math.max(0, parseInt(a.cursor, 10) || 0) : 0;
      const page = ranked
        .slice(start, start + limit)
        .map((r) => ({ ...viewOf(cat, r.course), ...(r.match.evidence.length ? { matchedOn: r.match.evidence.slice(0, 4) } : {}) }));
      const next = start + limit < list.length ? String(start + limit) : undefined;
      return courseFound(
        {
          total: list.length,
          returned: page.length,
          ...(next ? { nextCursor: next } : {}),
          courses: page,
          notes: [
            "Rows come from the CRICOS index only. For entry figures and prerequisites, read the university's page (see get_domestic_course).",
          ],
        } as Omit<SearchData, "notice">,
        cat,
      );
    }),
  render: (d) =>
    withNotice(
      [
        `${d.returned} of ${d.total} courses (CRICOS index, best text match first, then by name).`,
        ...d.notes,
        ...d.courses.map((c) => `- ${courseLine(c)}${c.matchedOn?.some((m) => !m.endsWith("(exact)")) ? ` Matched: ${c.matchedOn.join("; ")}.` : ""}`),
        d.nextCursor ? `More results: cursor ${d.nextCursor}.` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    ),
});

// ---------------------------------------------------------------- get_domestic_course
export const getCourse = defineTool({
  name: "get_domestic_course",
  title: "Show one university course",
  description:
    "For adults (parents, careers advisers and applicants aged 18 or over). Shows one CRICOS index row with the university's own link and a reading checklist. It holds no entry figures or prerequisites: the assistant reads them from the university's course page, quotes them with the link and time read, and labels them as read by the assistant. Use a courseId from search_domestic_courses.",
  inputSchema: z.object({
    courseId: z.string().max(120).describe("Course id from search_domestic_courses"),
  }),
  ...base,
  handler: (a) =>
    withCatalogue<CourseDetail & { notice: string }>((cat) => {
      const c = findCourse(cat, a.courseId);
      if (!c) return notInIndex(cat, a.courseId);
      return courseFound(detailOf(cat, c), cat);
    }),
  render: (d) => withNotice(detailMarkdown(d)),
});

// ---------------------------------------------------------------- get_admissions_sources
const topic = z.enum([...TOPICS, "all"]);

interface AdmissionsData {
  /** The one state asked about, or null when none was given (then `overview` lists every system). */
  state: StateInfo | null;
  overview: StateInfo[];
  sources: SourceEntry[];
  rules: string;
  notice: string;
}

export const getAdmissionsSources = defineTool({
  name: "get_admissions_sources",
  title: "Find admissions pages for a state",
  description:
    "For adults (parents, careers advisers and applicants aged 18 or over). Gives the official pages to read for one state's university admissions: scaling (the most recent report), how the ATAR is calculated, key dates, preferences and offers, early entry, adjustment or bonus schemes and subject rules, each with a reading checklist. State is vic (VTAC and the VCE), nsw (UAC and the HSC), act (UAC and the ACT certificate) or qld (QTAC and the QCE). It returns links only: Ask Righto holds no scaled scores, dates or aggregate estimates, so the assistant reads the page and does any arithmetic the page defines itself.",
  inputSchema: z.object({
    state: z.enum(STATES).optional().describe("The state the applicant studies senior secondary in: vic, nsw, act or qld. Ask the user if unknown."),
    topic: topic.optional().describe("What to find: scaling, atar-rules, key-dates, preferences, early-entry, adjustment-factors, subject-rules or all (default)"),
  }),
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
  datasets: ["admissions-links"] as const,
  handler: (a): Grounded<AdmissionsData> => {
    if (!a.state) {
      // Answer first: with no state, list each system's centre and say the choice depends on where senior secondary is studied.
      const overview = STATES.map((st) => STATE_INFO[st]);
      return found({
        data: {
          state: null,
          overview,
          sources: [],
          rules:
            "No state was given, so this lists each system's admissions centre. Which one applies depends on where the applicant studies senior secondary, not on where they live now or which university they want. Tell the user this is a general starting point, then ask which state they study in (or call again with state) for the pages to read, dates and scaling. " +
            AGGREGATE_NOTICE +
            " " +
            COMPARABILITY_NOTICE,
          notice: "Links only: Ask Righto has not read these pages and stores nothing from them. General information, not advice.",
        },
        source: {
          name: "VTAC, UAC and QTAC official sites (links only)",
          url: STATE_INFO.vic.centreUrl,
          licence: "Links only; Ask Righto stores no content from these sites",
        },
        asOf: `${SOURCES.map((x) => x.checkedOn ?? x.indexedOn).sort()[0]!}T00:00:00Z`,
        warnings: [],
      });
    }
    const info = STATE_INFO[a.state];
    const sources = sourcesFor(a.state, a.topic ?? "all");
    const unverified = sources.some((s) => !s.checkedOn);
    const asOf = sources.map((s) => s.checkedOn ?? s.indexedOn).sort()[0]!;
    return found({
      data: {
        state: info,
        overview: [],
        sources,
        rules:
          "Read the page, then quote only the checklist items with the page link and the time you read them, labelled as read by the assistant. Never send what you read back to an Ask Righto tool. Stop at a bot check or login. " +
          AGGREGATE_NOTICE +
          " " +
          COMPARABILITY_NOTICE,
        notice: "Links only: Ask Righto has not read these pages and stores nothing from them. General information, not advice.",
      },
      source: {
        name: `${info.centre} and ${info.authority} official pages (links only)`,
        url: sources[0]?.url ?? info.centreUrl,
        licence: "Links only; Ask Righto stores no content from these sites",
      },
      asOf: `${asOf}T00:00:00Z`,
      warnings: unverified ? [UNVERIFIED_WARNING] : [],
    });
  },
  render: (d) =>
    d.state === null
      ? [
          ...d.overview.map(
            (o) => `- ${o.stateName}: apply through ${o.centre} (${o.centreUrl}); certificate ${o.certificate} (${o.authority}).`,
          ),
          d.rules,
          d.notice,
        ].join("\n")
      : [
      `${d.state.stateName}: apply through ${d.state.centre} (${d.state.centreUrl}); certificate ${d.state.certificate} (${d.state.authority}). Entry figures here are named: ${d.state.figureKinds.join(", ")} (names as indexed, not confirmed).`,
      ...d.sources.map(
        (s) =>
          `- ${s.title} (${s.publisher}): ${s.url}\n  Read: ${s.readingChecklist.map((x, i) => `${i + 1}) ${x}`).join("; ")}`,
      ),
      d.rules,
      d.notice,
    ].join("\n"),
});
