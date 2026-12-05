#!/usr/bin/env node
// Build data/course-links/<provider>.yaml from a guide's extracted text.
// Usage: DATABASE_URL=postgres://... node scripts/course-links/build.mjs <monash|unsw|uts> <extracted text file> [--out data/course-links]
// Extract the text outside the repo first (for example `pdftotext -layout guide.pdf guide.txt`, or pypdf). The PDF and its text are never committed.
// Every CRICOS code is checked against intl_courses for that provider (read-only); unknown or expired codes are dropped and reported.
import pg from "pg";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dedupe, PROVIDERS, toYaml } from "./parsers.mjs";

const [which, file, ...rest] = process.argv.slice(2);
const p = PROVIDERS[which];
if (!p || !file) {
  console.error("usage: build.mjs <monash|unsw|uts> <extracted text file> [--out dir]");
  process.exit(2);
}
const out = rest[rest.indexOf("--out") + 1] ?? "data/course-links";
const parsed = p.parse(readFileSync(file, "utf8"));
const { kept, dropped, repeats } = dedupe(parsed);

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  options: `-c default_transaction_read_only=on -c search_path=${process.env.DATABASE_SCHEMA ?? "askrighto"}`,
});
await c.connect();
const { rows } = await c.query("select cricos_code, name, expired from intl_courses where provider_id=$1", [p.providerId]);
await c.end();
const reg = new Map(rows.map((r) => [r.cricos_code, r]));
const plain = (s) => s.replace(/[*#^~]+/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const final = [];
for (const r of kept) {
  if (!reg.has(r.cricos)) dropped.push({ ...r, why: "CRICOS code not in the register for this provider" });
  else if (reg.get(r.cricos).expired) dropped.push({ ...r, why: "course is expired in CRICOS" });
  else {
    // A wrapped line leaves only the start of the name: complete it from the register name when the printed text is its start.
    const regName = reg.get(r.cricos).name;
    const complete = plain(regName).startsWith(plain(r.name)) && regName.length > r.name.length;
    final.push(complete ? { ...r, name: regName } : r);
  }
}
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/${which}.yaml`, toYaml(p, final, new Date().toISOString().slice(0, 10)));
console.log(JSON.stringify({ provider: which, parsed: parsed.length, written: final.length, repeatedRows: repeats, dropped: dropped.length }));
for (const d of dropped) console.log(`dropped ${d.code} ${d.cricos}: ${d.why}`);
