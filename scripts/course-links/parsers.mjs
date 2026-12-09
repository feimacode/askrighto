// Parsers for the three pilot guides. Each takes the guide's extracted text and returns [{ cricos, code, name }].
// They read identifiers and the printed course name only; nothing else from the guide is kept.

const CRICOS = "\\d{6}[0-9A-Z]";

/** Monash: a title line, then "COURSE CODE: M2006 CRICOS CODE: 075119J". */
export function parseMonash(text) {
  const lines = text.split("\n");
  const out = [];
  lines.forEach((l, i) => {
    const m = l.match(new RegExp(`COURSE CODE:\\s*([A-Z]\\d{4})\\s+CRICOS CODE:\\s*(${CRICOS})`));
    // A trailing footnote digit sticks to the title ("Bachelor of Nursing1"): drop it.
    if (m && i > 0) out.push({ cricos: m[2], code: m[1], name: lines[i - 1].trim().replace(/([a-z)])\d+$/, "$1") });
  });
  return out;
}

/** UNSW: a table row "Bachelor of Arts* 3409 001916C 3 Feb/May/Sep ...": name, program code, CRICOS code, duration. */
export function parseUnsw(text) {
  const out = [];
  for (const l of text.split("\n")) {
    const m = l.match(new RegExp(`^(.+?)\\s+(\\d{4})\\s+(${CRICOS})\\s+\\d`));
    if (m) out.push({ cricos: m[3], code: m[2], name: m[1].replace(/[*#^~]+$/, "").trim() });
  }
  return out;
}

/** UTS: a table row "C10026 006487A Bachelor of Business    6 $25,508 ...": course code, CRICOS code, name. */
export function parseUts(text) {
  const out = [];
  for (const l of text.split("\n")) {
    const m = l.match(new RegExp(`^(C\\d{5})\\s+(${CRICOS})\\s+(.+)$`));
    if (m) out.push({ cricos: m[2], code: m[1], name: m[3].split(/\s{2,}/)[0].trim() });
  }
  return out;
}

/**
 * QUT: the guide's course table rows "Bachelor of Business Yes BS05 003491G GP 3 years ..." (name, pathway, course code, CRICOS code),
 * its entry-requirement tables "Bachelor of Business BS05 003491G 6.5 ..." and the course boxes "CRICOS 113183D / Course code AB05".
 * A printed name is kept only from the course table (it can wrap, so the generator completes it from the register name).
 */
export function parseQut(text) {
  const lines = text.split("\n");
  const pairs = new Map();
  const add = (code, cricos, name) => {
    const k = `${code}|${cricos}`;
    const prev = pairs.get(k);
    if (!prev) pairs.set(k, { cricos, code, name: name ?? "" });
    else if (!prev.name && name) prev.name = name;
  };
  lines.forEach((l, i) => {
    const t = l.match(new RegExp(`^(.*?)\\s+(?:Yes|No)\\s+([A-Z]{2}\\d{2})\\s+(${CRICOS})\\s+\\S`));
    if (t) {
      // A wrapped name leaves only its tail (or a "Majors:" line) before the code: trust the printed name only when it starts like a degree title.
      const n = t[1].replace(/[‡~*#^†+]+/g, "").replace(/\s+/g, " ").trim();
      add(t[2], t[3], /^(Bachelor|Master|Graduate|Diploma|Doctor|Associate|Executive)\b/i.test(n) ? n : "");
    }
    else for (const m of l.matchAll(new RegExp(`\\b([A-Z]{2}\\d{2})\\s+(${CRICOS})\\b`, "g"))) add(m[1], m[2]);
    const c = l.match(new RegExp(`^CRICOS (${CRICOS})\\s*$`));
    const k = c && lines[i + 1]?.match(/^Course code ([A-Z]{2}\d{2})/);
    if (c && k) add(k[1], c[1]);
  });
  return [...pairs.values()];
}

export const PROVIDERS = {
  rmit: {
    providerId: "00122A",
    name: "RMIT University",
    rule: "rmit",
    source: { name: "Program pages (www.rmit.edu.au)", edition: "2027", readOn: "2026-12-08" },
    parse: () => [],
  },
  uq: {
    providerId: "00025B",
    name: "The University of Queensland",
    rule: "uq",
    source: { name: "Program pages (study.uq.edu.au)", edition: "2027", readOn: "2026-12-08" },
    parse: () => [],
  },
  latrobe: {
    providerId: "00115M",
    name: "La Trobe University",
    rule: "latrobe",
    source: { name: "Handbook course pages (handbook.latrobe.edu.au)", edition: "2027", readOn: "2026-12-07" },
    parse: () => [],
  },
  qut: {
    providerId: "00213J",
    name: "Queensland University of Technology",
    rule: "qut",
    source: { name: "International Study Guide", edition: "2027", readOn: "2026-12-06" },
    parse: parseQut,
  },
  unimelb: {
    providerId: "00116K",
    name: "The University of Melbourne",
    rule: "unimelb",
    source: { name: "Find a course pages and sitemap (study.unimelb.edu.au)", edition: "as at 6 Dec 2026", readOn: "2026-12-06" },
    parse: () => [],
  },
  monash: {
    providerId: "00008C",
    name: "Monash University",
    rule: "monash",
    source: { name: "International Undergraduate Course Guide", edition: "2027", readOn: "2026-12-04" },
    parse: parseMonash,
  },
  unsw: {
    providerId: "00098G",
    name: "UNSW Sydney",
    rule: "unsw",
    source: { name: "International Student Guide", edition: "2027", readOn: "2026-12-05" },
    parse: parseUnsw,
  },
  uts: {
    providerId: "00099F",
    name: "University of Technology Sydney",
    rule: "uts",
    source: { name: "International Undergraduate Course Summary Table", edition: "2027", readOn: "2026-12-05" },
    parse: parseUts,
  },
};

const plain = (x) => (x ?? "").replace(/[*#^~]+/g, "").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * Keep one row per CRICOS code and per course code; drop and report conflicts. Pure, so it can be tested.
 * When one CRICOS code is printed with two course codes, `regNames` (CRICOS code to register name) lets the row whose printed name equals the
 * register name win; with no such single row both are dropped.
 */
export function dedupe(rows, regNames = new Map()) {
  const dropped = [];
  let repeats = 0;
  const byCricos = new Map();
  for (const r of rows) {
    if (!byCricos.has(r.cricos)) byCricos.set(r.cricos, []);
    const g = byCricos.get(r.cricos);
    if (g.some((x) => x.code === r.code)) repeats++;
    else g.push(r);
  }
  const stage = [];
  for (const [cricos, g] of byCricos) {
    if (g.length === 1) {
      stage.push(g[0]);
      continue;
    }
    const eq = g.filter((r) => r.name && plain(r.name) === plain(regNames.get(cricos)));
    if (eq.length === 1) {
      stage.push(eq[0]);
      for (const r of g) if (r !== eq[0]) dropped.push({ ...r, why: "CRICOS code also printed with a course code whose name matches the register name" });
    } else for (const r of g) dropped.push({ ...r, why: "CRICOS code listed with two course codes" });
  }
  const codeCount = new Map();
  for (const r of stage) codeCount.set(r.code, (codeCount.get(r.code) ?? 0) + 1);
  const kept = [];
  for (const r of stage) {
    if (codeCount.get(r.code) > 1) dropped.push({ ...r, why: "course code listed with two CRICOS codes" });
    else kept.push(r);
  }
  return { kept: kept.sort((a, b) => a.code.localeCompare(b.code)), dropped, repeats };
}

/** The YAML text of a link file. Rows are written one per line. */
export function toYaml(p, rows, generatedAt) {
  const q = (s) => JSON.stringify(s);
  return [
    `# Course link index for ${p.name}: identifier pairs read from the university's own published guide. Generated by scripts/course-links/build.mjs; do not edit by hand.`,
    `# Holds identifiers and the printed course name only (for matching and slug building). No course facts and no guide text.`,
    `providerId: ${q(p.providerId)}`,
    `name: ${q(p.name)}`,
    `rule: ${p.rule}`,
    `source:`,
    `  name: ${q(p.source.name)}`,
    `  edition: ${q(p.source.edition)}`,
    `  readOn: ${q(p.source.readOn)}`,
    `generatedAt: ${q(generatedAt)}`,
    `courses:`,
    ...rows.map(
      (r) =>
        `  - { cricos: ${q(r.cricos)}, ${r.code ? `code: ${q(r.code)}, ` : ""}name: ${q(r.name)}${r.path ? `, path: ${q(r.path)}` : ""}${r.via ? `, via: ${r.via}` : ""} }`,
    ),
    "",
  ].join("\n");
}
