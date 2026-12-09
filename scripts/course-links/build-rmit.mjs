#!/usr/bin/env node
// Build data/course-links/rmit.yaml for RMIT from scan-rmit.mjs results (each program page's plan table printed its CRICOS codes).
// Usage: DATABASE_URL=... node scripts/course-links/build-rmit.mjs --scan results.jsonl [--out data/course-links]
import pg from "pg";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PROVIDERS, toYaml } from "./parsers.mjs";

const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : undefined);
const scan = readFileSync(arg("--scan"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const out = arg("--out") ?? "data/course-links";
const p = PROVIDERS.rmit;
const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  options: `-c default_transaction_read_only=on -c search_path=${process.env.DATABASE_SCHEMA ?? "askrighto"}`,
});
await c.connect();
const { rows } = await c.query("select cricos_code, name, expired from intl_courses where provider_id=$1", [p.providerId]);
await c.end();
const reg = new Map(rows.map((r) => [r.cricos_code, r]));
const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const byCricos = new Map();
const dropped = [];
for (const r of scan) {
  if (r.s !== 200 || !r.plan || !r.cr?.length) continue;
  for (const cricos of r.cr) {
    if (!reg.has(cricos)) { dropped.push(`${r.path} ${cricos}: not a CRICOS course of RMIT in the register`); continue; }
    if (reg.get(cricos).expired) { dropped.push(`${r.path} ${cricos}: expired in CRICOS`); continue; }
    const row = { cricos, code: r.plan, name: r.t, path: r.path, via: "page" };
    const prev = byCricos.get(cricos);
    // One CRICOS code on two program pages: keep the page whose title equals the register name, otherwise the first; report the other.
    if (!prev) byCricos.set(cricos, row);
    else if (plain(row.name) === plain(reg.get(cricos).name) && plain(prev.name) !== plain(reg.get(cricos).name)) { dropped.push(`${prev.path} ${cricos}: same CRICOS code as ${row.path} (title matches the register name)`); byCricos.set(cricos, row); }
    else dropped.push(`${r.path} ${cricos}: same CRICOS code as ${prev.path}`);
  }
}
const list = [...byCricos.values()].sort((a, b) => a.path.localeCompare(b.path) || a.cricos.localeCompare(b.cricos));
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/rmit.yaml`, toYaml(p, list, new Date().toISOString().slice(0, 10)));
console.log(JSON.stringify({ programPagesRead: scan.length, pagesWithCricos: scan.filter((r) => r.cr?.length).length, pagesWithSeveralCricos: scan.filter((r) => r.cr?.length > 1).length, written: list.length, dropped: dropped.length, rmitLiveCoursesInDb: [...reg.values()].filter((r) => !r.expired).length }));
for (const d of dropped) console.log("dropped", d);
