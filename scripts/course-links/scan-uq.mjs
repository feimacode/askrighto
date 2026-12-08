#!/usr/bin/env node
// Read UQ's program pages (plain HTTP, 3.2 s apart; robots.txt has no crawl delay and does not disallow /study-options/programs) and append one JSON line per
// program to a results file: { path, s, code, cr: [CRICOS codes], t }. The program list comes from UQ's own sitemap (https://study.uq.edu.au/sitemap.xml).
// A program page's HTML holds <dd data-cricos-codes>CRICOS code(s)</dd> and the program code; the international view is applied by the page's script after
// load (the server returns the same shell for ?studentType=international and ?studentType=domestic), so the codes are the same in both.
// Usage: node scripts/course-links/scan-uq.mjs results.jsonl    (resumes by skipping paths already in the file)
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const OUT = process.argv[2];
const HOST = "https://study.uq.edu.au";
const UA = "AskRightoResearchProbe/0.1 (+https://askrighto.com.au; course link index)";
const DELAY = 3200;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  await sleep(DELAY);
  const r = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(30000) });
  return { status: r.status, body: await r.text() };
};

const robots = await (await fetch(`${HOST}/robots.txt`, { headers: { "user-agent": UA } })).text();
if (/^\s*disallow:\s*\/study-options/im.test(robots) || /^\s*crawl-delay:\s*([4-9]|\d{2,})/im.test(robots)) throw new Error("robots.txt forbids this or asks for a longer delay");
const index = await get(`${HOST}/sitemap.xml`);
const pages = [...index.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
const paths = [];
for (const p of pages) {
  const x = await get(p);
  for (const m of x.body.matchAll(/<loc>[^<]*\/study-options\/programs\/([a-z0-9-]+-(\d{4}))(?:\?[^<]*)?<\/loc>/g)) if (!paths.includes(m[1])) paths.push(m[1]);
}
const done = new Set(existsSync(OUT) ? readFileSync(OUT, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).path) : []);
console.log(`${paths.length} program paths, ${done.size} already read`);
for (const path of paths) {
  if (done.has(path)) continue;
  const { status, body } = await get(`${HOST}/study-options/programs/${path}`);
  if (/just a moment|verify you are human|attention required/i.test(body.slice(0, 3000))) { console.error(`bot check at ${path}: stopping`); process.exit(3); }
  const cr = ((body.match(/data-cricos-codes>([^<]*)</) ?? [])[1] ?? "").split(/[^0-9A-Z]+/).filter((c) => /^\d{6}[0-9A-Z]$/.test(c));
  const code = (body.match(/Program Code<\/dt><dd>(\d{4})</) ?? [])[1] ?? null;
  const t = ((body.match(/<title>([^<]*)/) ?? [])[1] ?? "").replace(/ - Study - The University of Queensland.*$/, "").replace(/\s+/g, " ").trim();
  appendFileSync(OUT, JSON.stringify({ path, s: status, code, cr, t }) + "\n");
}
console.log("done");
