#!/usr/bin/env node
// Build data/course-links/<provider>.yaml from a guide's extracted text.
// Usage: DATABASE_URL=postgres://... node scripts/course-links/build.mjs <monash|unsw|uts|qut> <extracted text file> [--out data/course-links]
// Extract the text outside the repo first (for example `pdftotext -layout guide.pdf guide.txt`, or pypdf). The PDF and its text are never committed.
// Every CRICOS code is checked against intl_courses for that provider (read-only); unknown or expired codes are dropped and reported.
import pg from "pg";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dedupe, PROVIDERS, toYaml } from "./parsers.mjs";

const [which, file, ...rest] = process.argv.slice(2);
const p = PROVIDERS[which];
if (!p || !file) {
  console.error("usage: build.mjs <monash|unsw|uts|qut> <extracted text file> [--out dir]");
  process.exit(2);
}
const opt = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : undefined);
const out = opt("--out") ?? "data/course-links";
// --active FILE: comma-separated course codes the university lists as active; rows with another code are dropped.
const active = opt("--active") ? new Set(readFileSync(opt("--active"), "utf8").trim().split(/[,\s]+/)) : undefined;
// --verified FILE: comma-separated CRICOS codes whose course page was opened in a real browser and printed the course code and CRICOS code.
const verified = opt("--verified") ? new Set(readFileSync(opt("--verified"), "utf8").trim().split(/[,\s]+/)) : new Set();
// --extra FILE: lines "course code|CRICOS code|name" for courses the guide missed, taken from the university's active course list and kept only where the
// list title equals the register name exactly and uniquely. They are paired by name (via "name") unless --verified lists their CRICOS code.
const extra = opt("--extra")
  ? readFileSync(opt("--extra"), "utf8").trim().split("\n").filter(Boolean).map((l) => { const [code, cricos, name] = l.split("|"); return { code, cricos, name, extra: true }; })
  : [];
const parsed = p.parse(readFileSync(file, "utf8"));

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  options: `-c default_transaction_read_only=on -c search_path=${process.env.DATABASE_SCHEMA ?? "askrighto"}`,
});
await c.connect();
const { rows } = await c.query("select cricos_code, name, expired from intl_courses where provider_id=$1", [p.providerId]);
await c.end();
const reg = new Map(rows.map((r) => [r.cricos_code, r]));
const { kept: deduped, dropped, repeats } = dedupe(parsed, new Map(rows.map((r) => [r.cricos_code, r.name])));
const kept = deduped.filter((r) => {
  if (active && !active.has(r.code)) {
    dropped.push({ ...r, why: "course code is not in the university's active course list" });
    return false;
  }
  return true;
});
const plain = (s) => s.replace(/[*#^~]+/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const live = (code) => reg.has(code) && !reg.get(code).expired;
const final = [];
for (const r of kept) {
  if (!reg.has(r.cricos)) dropped.push({ ...r, why: "CRICOS code not in the register for this provider" });
  else if (reg.get(r.cricos).expired) dropped.push({ ...r, why: "course is expired in CRICOS" });
  else {
    // A wrapped line leaves only the start of the name: complete it from the register name when the printed text is its start.
    const regName = reg.get(r.cricos).name;
    const noAnd = (x) => plain(x).replace(/\band\b/g, "").replace(/\s+/g, " ").trim();
    // ...or the printed name differs from the register name only by a dropped "and" (a typo in the guide).
    const complete = (plain(regName).startsWith(plain(r.name)) && regName.length > r.name.length) || (r.name && noAnd(regName) === noAnd(r.name) && regName !== r.name);
    final.push({ ...(complete ? { ...r, name: regName } : r), ...(verified.has(r.cricos) ? { via: "page" } : {}) });
  }
}
for (const r of extra) {
  if (!live(r.cricos) || final.some((f) => f.cricos === r.cricos || f.code === r.code)) dropped.push({ ...r, why: "extra row is not a live QUT course or duplicates a guide row" });
  else if (plain(reg.get(r.cricos).name) !== plain(r.name)) dropped.push({ ...r, why: "extra row: list title differs from the register name" });
  else final.push({ cricos: r.cricos, code: r.code, name: reg.get(r.cricos).name, via: verified.has(r.cricos) ? "page" : "name" });
}
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/${which}.yaml`, toYaml(p, final, new Date().toISOString().slice(0, 10)));
console.log(JSON.stringify({ provider: which, parsed: parsed.length, written: final.length, repeatedRows: repeats, dropped: dropped.length }));
for (const d of dropped) console.log(`dropped ${d.code} ${d.cricos}: ${d.why}`);
