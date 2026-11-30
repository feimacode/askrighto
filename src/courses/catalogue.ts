/** The loaded CRICOS course index in memory, plus the search helpers the tools use. */
import {
  compileQuery,
  rankRecords,
  vocabulary,
  type Match,
  type SearchField,
} from "../core/search/index.js";
import type { AdmissionsState } from "./sources.js";
import type { Course, Provider } from "./types.js";

export interface Catalogue {
  providers: Provider[];
  courses: Course[];
  loadedAt: Date;
}

export interface CatalogueSource {
  catalogue(): Promise<Catalogue>;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function findCourse(cat: Catalogue, id: string): Course | undefined {
  return cat.courses.find((c) => c.id === id);
}

const REGION_STATES: Record<string, AdmissionsState[]> = { vic: ["vic"], "nsw-act": ["nsw"], qld: ["qld"] };

/** The states whose admissions system applies to a provider: its `states`, or the default for its region. */
export function admissionsStatesOf(p: Provider | undefined): AdmissionsState[] {
  if (!p) return [];
  return p.states?.length ? p.states : (REGION_STATES[p.region ?? "vic"] ?? []);
}

export function providerOf(cat: Catalogue, c: Course): Provider | undefined {
  return cat.providers.find((p) => p.id === c.providerId);
}

export interface SearchFilter {
  query?: string;
  /** Alternative words the host supplies (synonyms, related terms). */
  keywords?: string[];
  university?: string;
  campus?: string;
  /** `vic`, `nsw-act` or `qld`: the region of the provider. */
  region?: string;
}

/** Matches a university by id, name or a distinctive word of its name ("monash", "RMIT"). */
export function matchProvider(cat: Catalogue, q: string): Provider[] {
  const n = norm(q);
  if (!n) return [];
  const exact = cat.providers.filter((p) => p.id === n || norm(p.name) === n);
  if (exact.length) return exact;
  return cat.providers.filter(
    (p) =>
      norm(p.name).includes(n) ||
      n.split(" ").every((w) => norm(p.name).split(" ").includes(w)),
  );
}

const placeWords = new WeakMap<Catalogue, Set<string>>();
/** Words that name a campus or city in the index. A query word like this ranks courses but never empties the result. */
export function placesOf(cat: Catalogue): Set<string> {
  let v = placeWords.get(cat);
  if (!v) {
    v = vocabulary(cat.courses.flatMap((c) => c.campuses));
    placeWords.set(cat, v);
  }
  return v;
}

export function courseFields(cat: Catalogue, c: Course): SearchField[] {
  const prov = cat.providers.find((p) => p.id === c.providerId);
  return [
    { name: "name", weight: 3, text: c.name },
    ...(prov ? [{ name: "university", weight: 1, text: prov.name, synonyms: false }] : []),
    ...c.campuses.map((x) => ({ name: "campus", weight: 1, text: x, synonyms: false })),
  ];
}

export interface RankedCourse {
  course: Course;
  match: Match;
}

/** Courses passing the filters, best text match first, then by name. */
export function rankCourses(cat: Catalogue, f: SearchFilter): RankedCourse[] {
  const unis = f.university ? new Set(matchProvider(cat, f.university).map((p) => p.id)) : undefined;
  const campus = f.campus ? norm(f.campus) : "";
  const regionOf = (id: string) => cat.providers.find((p) => p.id === id)?.region ?? "vic";
  const base = cat.courses
    .filter((c) => {
      if (f.region && regionOf(c.providerId) !== f.region) return false;
      if (unis && !unis.has(c.providerId)) return false;
      if (campus && !c.campuses.some((x) => norm(x).includes(campus))) return false;
      return true;
    })
    .sort((x, y) => x.name.localeCompare(y.name) || x.id.localeCompare(y.id));
  const q = compileQuery(f.query, f.keywords, { isPlace: (w) => placesOf(cat).has(w) });
  if (q.empty) return base.map((course) => ({ course, match: { score: 0, matchAll: true, viaKeyword: false, evidence: [] } }));
  return rankRecords(q, base, (c) => courseFields(cat, c)).map((r) => ({ course: r.item, match: r.match }));
}

export function filterCourses(cat: Catalogue, f: SearchFilter): Course[] {
  return rankCourses(cat, f).map((r) => r.course);
}
