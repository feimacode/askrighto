#!/usr/bin/env node
// Build data/course-links/unimelb.yaml for the University of Melbourne. Melbourne publishes no guide that pairs codes, so the pairs come from its own pages:
//   --scan  JSON {"<path>": { code, cr: [CRICOS codes], ... }} read in a real browser from the course pages listed in
//           https://study.unimelb.edu.au/sitemaps/find-a-course.xml (the page prints the course code and the CRICOS code together): via "page";
//   --names JSON [[cricos, name, "level/slug"], ...]: CRICOS courses whose name equals a sitemap page's slug exactly and uniquely (page not read): via "name".
// Usage: DATABASE_URL=... node scripts/course-links/build-unimelb.mjs --scan scan.json --names names.json [--out data/course-links]
import pg from "pg";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PROVIDERS, toYaml } from "./parsers.mjs";

const arg = (k) => process.argv[process.argv.indexOf(k) + 1];
const scan = JSON.parse(readFileSync(arg("--scan"), "utf8"));
const names = JSON.parse(readFileSync(arg("--names"), "utf8"));
const out = process.argv.includes("--out") ? arg("--out") : "data/course-links";
const p = PROVIDERS.unimelb;

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  options: `-c default_transaction_read_only=on -c search_path=${process.env.DATABASE_SCHEMA ?? "askrighto"}`,
});
await c.connect();
const { rows } = await c.query("select cricos_code, name, expired from intl_courses where provider_id=$1", [p.providerId]);
await c.end();
const reg = new Map(rows.map((r) => [r.cricos_code, r]));
const live = (code) => reg.has(code) && !reg.get(code).expired;

const final = new Map();
const dropped = [];
for (const [path, s] of Object.entries(scan)) {
  if (!s.code || !s.cr?.length) continue;
  for (const cricos of s.cr) {
    if (!live(cricos)) dropped.push(`${path} ${cricos}: not a live CRICOS course for Melbourne`);
    else if (!final.has(cricos)) final.set(cricos, { cricos, code: s.code, name: reg.get(cricos).name, path: path.replace(/^\/find\/courses\//, "").replace(/\/$/, ""), via: "page" });
  }
}
let page = final.size, byName = 0;
const claimed = new Set([...final.values()].map((r) => r.path));
for (const [cricos, , path] of names) {
  if (final.has(cricos) || !live(cricos)) continue;
  if (claimed.has(path)) { dropped.push(`${path} ${cricos}: page already paired to another CRICOS code`); continue; }
  final.set(cricos, { cricos, name: reg.get(cricos).name, path, via: "name" });
  byName++;
}
const list = [...final.values()].sort((a, b) => a.path.localeCompare(b.path) || a.cricos.localeCompare(b.cricos));
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/unimelb.yaml`, toYaml(p, list, new Date().toISOString().slice(0, 10)));
console.log(JSON.stringify({ written: list.length, pairedFromPage: page, pairedByName: byName, dropped: dropped.length, melbourneCoursesInDb: [...reg.values()].filter((r) => !r.expired).length }));
for (const d of dropped) console.log("dropped", d);
