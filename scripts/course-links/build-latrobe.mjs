#!/usr/bin/env node
// Build data/course-links/latrobe.yaml for La Trobe University. La Trobe publishes no pairing guide, so the pairs come from its own handbook pages, which
// print the CRICOS code (page data "cricos_code") for each 2027 course code:
//   --scan      JSON { "<course code>": { cr: "<CRICOS code>"|null, t: "<page title>" } } read in a real browser from the handbook course pages listed in
//               https://handbook.latrobe.edu.au/sitemap.xml (5 seconds or more apart);
//   --marketing JSON [ "<course slug>", ... ] whose page www.latrobe.edu.au/courses/<slug> was fetched in a real browser, stayed at that address and had a title equal to the course name.
// Usage: DATABASE_URL=... node scripts/course-links/build-latrobe.mjs --scan scan.json --marketing ok.json [--out data/course-links]
import pg from "pg";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PROVIDERS, toYaml } from "./parsers.mjs";

const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : undefined);
const scan = JSON.parse(readFileSync(arg("--scan"), "utf8"));
const marketing = new Set(arg("--marketing") ? JSON.parse(readFileSync(arg("--marketing"), "utf8")) : []);
const out = arg("--out") ?? "data/course-links";
const p = PROVIDERS.latrobe;

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  options: `-c default_transaction_read_only=on -c search_path=${process.env.DATABASE_SCHEMA ?? "askrighto"}`,
});
await c.connect();
const { rows } = await c.query("select cricos_code, name, expired from intl_courses where provider_id=$1", [p.providerId]);
await c.end();
const reg = new Map(rows.map((r) => [r.cricos_code, r]));

/** "Bachelor of Nursing - Melbourne (Bundoora) (HB003)" -> { name: "Bachelor of Nursing", campus: "Melbourne (Bundoora)" } */
export function splitTitle(t, code) {
  const base = t.replace(new RegExp(`\\s*\\(${code}\\)\\s*$`, "i"), "").trim();
  const i = base.lastIndexOf(" - ");
  return i > 0 ? { name: base.slice(0, i).trim(), campus: base.slice(i + 3).trim() } : { name: base, campus: "" };
}

const slugOf = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const byCricos = new Map();
const dropped = [];
for (const [code, v] of Object.entries(scan)) {
  if (!v.cr) continue;
  if (!reg.has(v.cr)) { dropped.push(`${code} ${v.cr}: CRICOS code not in the register for La Trobe`); continue; }
  if (reg.get(v.cr).expired) { dropped.push(`${code} ${v.cr}: expired in CRICOS`); continue; }
  const { name, campus } = splitTitle(v.t, code);
  const row = { cricos: v.cr, code, name, campus };
  const prev = byCricos.get(v.cr);
  // One CRICOS code on several campus codes: keep the Melbourne (Bundoora) one, else the first by code; report the rest.
  if (!prev) byCricos.set(v.cr, row);
  else if (/bundoora/i.test(row.campus) && !/bundoora/i.test(prev.campus)) { dropped.push(`${prev.code} ${v.cr}: same CRICOS code as ${code} (Melbourne kept)`); byCricos.set(v.cr, row); }
  else dropped.push(`${code} ${v.cr}: same CRICOS code as ${prev.code}`);
}
const list = [...byCricos.values()]
  .map((r) => ({
    cricos: r.cricos,
    code: r.code,
    name: r.name,
    ...(marketing.has(slugOf(r.name)) && /bundoora/i.test(r.campus) ? { path: slugOf(r.name) } : {}),
    via: "page",
  }))
  .sort((a, b) => a.code.localeCompare(b.code));
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/latrobe.yaml`, toYaml(p, list, new Date().toISOString().slice(0, 10)));
console.log(JSON.stringify({ handbookPagesRead: Object.keys(scan).length, withCricosCode: Object.values(scan).filter((v) => v.cr).length, written: list.length, withMarketingPath: list.filter((r) => r.path).length, dropped: dropped.length, laTrobeLiveCoursesInDb: [...reg.values()].filter((r) => !r.expired).length }));
for (const d of dropped) console.log("dropped", d);
