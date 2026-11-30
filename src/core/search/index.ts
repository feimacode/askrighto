/**
 * Shared text matching for the course and occupation search tools.
 *
 * Why: the first version required every query word to appear in a name, so one extra word ("degree", "Melbourne")
 * or a different word for the same thing ("doctor" for Medicine) returned nothing. This module keeps the rule that
 * every content word must be satisfied, but a word can be satisfied by an exact word, a word start, a curated synonym,
 * a one-letter typo fix, or a keyword the host supplies. Filler words and place words never empty a result.
 * Each match records how it was made, so the answer can say why a record appeared. Nothing here invents a fact:
 * it only decides which stored records to show and in what order.
 */
import synonymData from "./synonyms.json" with { type: "json" };

export type MatchHow = "exact" | "prefix" | "synonym" | "typo" | "keyword";

export interface SearchField {
  /** Label shown in evidence, e.g. "name", "provider", "campus". */
  name: string;
  weight: number;
  text: string;
  /** False for provider and campus text: synonyms and keywords never match there ("cook" must not find James Cook University). Default true. */
  synonyms?: boolean;
}

interface Alt {
  words: string[];
  how: "synonym" | "keyword";
}
interface Term {
  words: string[];
  alts: Alt[];
  /** A place word: ranks a record higher when it matches, but never required. */
  soft: boolean;
}
export interface CompiledQuery {
  terms: Term[];
  keywords: Term[];
  /** Words dropped as filler (shown to the host so nothing is silently ignored). */
  dropped: string[];
  /** True when there is nothing to match on, so the caller applies only its other filters. */
  empty: boolean;
}
export interface Match {
  score: number;
  /** Every content word was satisfied by the query itself, not only through a keyword. */
  matchAll: boolean;
  viaKeyword: boolean;
  evidence: string[];
}

const FILLER = new Set(
  "a an the of in at on for to and with from about me my i want study studying course courses degree degrees uni unis program programs programme programmes".split(" "),
);

export const norm = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const tokens = (s: string): string[] => norm(s).split(" ").filter(Boolean);

/** Tokens of record text, remembered between queries: the same 23k names are scanned on every search. */
const tokenMemo = new Map<string, string[]>();
const recordTokens = (s: string): string[] => {
  let t = tokenMemo.get(s);
  if (!t) {
    if (tokenMemo.size > 200_000) tokenMemo.clear();
    t = tokens(s);
    tokenMemo.set(s, t);
  }
  return t;
};
type Prepared = { name: string; weight: number; toks: string[]; synonyms: boolean };
const prepare = (fields: SearchField[]): Prepared[] =>
  fields.map((f) => ({ name: f.name, weight: f.weight, toks: recordTokens(f.text), synonyms: f.synonyms !== false }));

/** A query word of 4 or more letters matches the start of a word; a shorter one must be a whole word. */
export const wordMatches = (haystack: string, word: string): boolean =>
  tokens(haystack).some((t) => (word.length >= 4 ? t.startsWith(word) : t === word));

/** True when a and b differ by at most one insertion, deletion or substitution. */
function withinOne(a: string, b: string): boolean {
  if (a === b) return true;
  const d = a.length - b.length;
  if (d > 1 || d < -1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  return d === 1 ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
}

interface Group {
  terms: string[][];
}
const GROUPS: Group[] = (synonymData.groups as { terms: string[]; source: string }[]).map((g) => ({
  terms: g.terms.map(tokens),
}));
const key = (w: string[]) => w.join(" ");

function altsFor(words: string[]): Alt[] {
  const k = key(words);
  const out: Alt[] = [];
  for (const g of GROUPS)
    if (g.terms.some((t) => key(t) === k))
      // A phrase never matches through one of its own words ("software developer" must not match "Photographic Developers").
      for (const t of g.terms) if (key(t) !== k && !(words.length > 1 && t.every((w) => words.includes(w)))) out.push({ words: t, how: "synonym" });
  return out;
}

export interface CompileOptions {
  /** Tells whether a word is a place in the data (a campus or city). Such words are never required. */
  isPlace?: (word: string) => boolean;
}

export function compileQuery(query?: string, keywords?: readonly string[], opts: CompileOptions = {}): CompiledQuery {
  const words = query ? tokens(query) : [];
  const terms: Term[] = [];
  const dropped: string[] = [];
  const multi = GROUPS.flatMap((g) => g.terms).filter((t) => t.length > 1).sort((a, b) => b.length - a.length);
  for (let i = 0; i < words.length; ) {
    const phrase = multi.find((p) => p.every((w, j) => words[i + j] === w));
    if (phrase) {
      terms.push({ words: phrase, alts: altsFor(phrase), soft: false });
      i += phrase.length;
      continue;
    }
    const w = words[i]!;
    terms.push({ words: [w], alts: altsFor([w]), soft: false });
    i++;
  }
  const content = terms.filter((t) => !(t.words.length === 1 && FILLER.has(t.words[0]!)));
  const kept = content.length > 0 ? content : terms;
  for (const t of terms) if (!kept.includes(t)) dropped.push(key(t.words));
  const hard = kept.filter((t) => !(t.words.length === 1 && opts.isPlace?.(t.words[0]!)));
  if (hard.length > 0 && hard.length < kept.length)
    for (const t of kept) if (!hard.includes(t)) t.soft = true;
  const kw: Term[] = (keywords ?? [])
    .map((k) => tokens(k))
    .filter((w) => w.length > 0)
    .map((w) => ({ words: w, alts: [], soft: false }));
  return { terms: kept, keywords: kw, dropped, empty: kept.length === 0 && kw.length === 0 };
}

const ALT_DISCOUNT = 0.6;
const HOW_VALUE: Record<MatchHow, number> = { exact: 3, prefix: 2, synonym: 2, keyword: 2, typo: 1 };
const HOW_RANK: MatchHow[] = ["typo", "keyword", "synonym", "prefix", "exact"];

interface WordHit {
  score: number;
  field: string;
  how: MatchHow;
}
function matchWord(word: string, fields: Prepared[], typo = true): WordHit | undefined {
  let best: WordHit | undefined;
  const consider = (score: number, field: string, how: MatchHow) => {
    if (!best || score > best.score) best = { score, field, how };
  };
  const stem = word.length >= 6 && word.endsWith("s") ? word.slice(0, -1) : word;
  for (const f of fields)
    for (const t of f.toks) {
      if (t === word) consider(HOW_VALUE.exact * f.weight, f.name, "exact");
      else if (word.length >= 4 && t.startsWith(word)) consider(HOW_VALUE.prefix * f.weight, f.name, "prefix");
      else if (stem !== word && t.startsWith(stem)) consider(HOW_VALUE.prefix * f.weight, f.name, "prefix");
      else if (typo && word.length >= 5 && t.length >= 5 && withinOne(word, t)) consider(HOW_VALUE.typo * f.weight, f.name, "typo");
    }
  return best;
}

interface TermHit {
  score: number;
  how: MatchHow;
  text: string;
}
function matchTerm(term: Term, fields: Prepared[], asKeyword = false, typo = true): TermHit | undefined {
  const all = (words: string[], capHow?: "synonym" | "keyword"): TermHit | undefined => {
    let score = 0;
    let how: MatchHow = "exact";
    let field = "";
    // A synonym or keyword only counts in the name and field text, not in provider or campus text.
    const pool = capHow ? fields.filter((f) => f.synonyms) : fields;
    for (const w of words) {
      const h = matchWord(w, pool, typo);
      if (!h) return undefined;
      score += h.score;
      field = h.field;
      if (HOW_RANK.indexOf(h.how) < HOW_RANK.indexOf(how)) how = h.how;
    }
    if (capHow && HOW_RANK.indexOf(capHow) < HOW_RANK.indexOf(how)) how = capHow;
    // Always below an exact match of what the user typed.
    if (capHow) score *= ALT_DISCOUNT;
    return { score, how, text: `${words.join(" ")} in ${field} (${how})` };
  };
  let best = all(term.words, asKeyword ? "keyword" : undefined);
  for (const a of term.alts) {
    const h = all(a.words, "synonym");
    if (h && (!best || h.score > best.score)) best = { ...h, text: `${term.words.join(" ")} as ${a.words.join(" ")} in ${h.text.split(" in ")[1]}` };
  }
  return best;
}

/** Scores one record. Returns undefined when it does not match. */
export function scoreRecord(q: CompiledQuery, fields: SearchField[]): Match | undefined {
  if (q.empty) return { score: 0, matchAll: true, viaKeyword: false, evidence: [] };
  const prepared = prepare(fields);
  const hard = q.terms.filter((t) => !t.soft);
  const soft = q.terms.filter((t) => t.soft);
  const evidence: string[] = [];
  let score = 0;
  let ok = hard.length > 0 || soft.length > 0;
  for (const t of hard) {
    const h = matchTerm(t, prepared);
    if (!h) {
      ok = false;
      break;
    }
    score += h.score;
    evidence.push(h.text);
  }
  if (ok && hard.length === 0 && !soft.some((t) => matchTerm(t, prepared))) ok = false;
  if (ok) {
    for (const t of soft) {
      const h = matchTerm(t, prepared);
      if (h) {
        score += h.score;
        evidence.push(h.text);
      }
    }
    return { score, matchAll: true, viaKeyword: false, evidence };
  }
  let best: Match | undefined;
  for (const k of q.keywords) {
    const h = matchTerm(k, prepared, true);
    if (h && (!best || h.score > best.score)) best = { score: h.score, matchAll: false, viaKeyword: true, evidence: [`keyword ${h.text}`] };
  }
  return best;
}

export interface Ranked<T> {
  item: T;
  match: Match;
}
/** Matching records, best first. Equal scores keep the caller's order (the sort must be stable and the input pre-ordered). */
export function rankRecords<T>(q: CompiledQuery, items: readonly T[], fieldsOf: (t: T) => SearchField[]): Ranked<T>[] {
  const out: Ranked<T>[] = [];
  for (const item of items) {
    const match = scoreRecord(q, fieldsOf(item));
    if (match) out.push({ item, match });
  }
  return out.sort((a, b) => Number(b.match.matchAll) - Number(a.match.matchAll) || b.match.score - a.match.score);
}

/** Words of a query that no record matches, and the nearest names by any single term: help for an empty result. */
export function nearMisses<T>(
  q: CompiledQuery,
  items: readonly T[],
  fieldsOf: (t: T) => SearchField[],
  nameOf: (t: T) => string,
  limit = 8,
): { unmatched: string[]; near: string[] } {
  const prepared = items.map((it) => prepare(fieldsOf(it)));
  const unmatched: string[] = [];
  const scores = new Map<number, number>();
  for (const t of q.terms) {
    let any = false;
    prepared.forEach((p, i) => {
      // No typo fixing here: the typo-fixed words already matched in the main search, and this scan covers every record.
      const h = matchTerm(t, p, false, false);
      if (h) {
        any = true;
        scores.set(i, (scores.get(i) ?? 0) + h.score);
      }
    });
    if (!any) unmatched.push(key(t.words));
  }
  const near = [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .map(([i]) => nameOf(items[i]!))
    .filter((n, i, all) => all.indexOf(n) === i)
    .slice(0, limit);
  return { unmatched, near };
}

/** Words of all the given texts, for place detection. */
export function vocabulary(texts: Iterable<string>): Set<string> {
  const v = new Set<string>();
  for (const t of texts) for (const w of tokens(t)) v.add(w);
  return v;
}

/** Formats evidence compactly for a result row. */
export const evidenceOf = (m: Match): string[] => m.evidence.slice(0, 4);
