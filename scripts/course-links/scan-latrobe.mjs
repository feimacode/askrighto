#!/usr/bin/env node
// Read La Trobe's 2027 handbook course pages (plain HTTP, 5.2 s apart; handbook robots.txt allows all, www.latrobe.edu.au asks for a 5 s crawl delay)
// and append one JSON line per course to a results file: { code, s, cr, t }. Resumes by skipping codes already in the file.
// Usage: node scripts/course-links/scan-latrobe.mjs results.jsonl [--after CODE]   (--after skips every code up to and including CODE in sitemap order)
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const OUT = process.argv[2];
const HOST = "https://handbook.latrobe.edu.au";
const UA = "AskRightoResearchProbe/0.1 (+https://askrighto.com.au; course link index)";
const DELAY = 5200;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  await sleep(DELAY);
  const r = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(30000) });
  return { status: r.status, body: await r.text() };
};

const robots = await (await fetch(`${HOST}/robots.txt`, { headers: { "user-agent": UA } })).text();
if (/^\s*disallow:\s*\/\s*$/im.test(robots)) throw new Error("robots.txt disallows everything");
const index = await get(`${HOST}/sitemap.xml`);
const maps = [...index.body.matchAll(/<loc>([^<]+sitemap-\d+-\d+\.xml)<\/loc>/g)].map((m) => m[1]); // the full sitemaps, not the daily increments
const codes = [];
for (const m of maps) {
  const x = await get(m);
  for (const l of x.body.matchAll(/<loc>([^<]+\/courses\/2027\/[^<]+)<\/loc>/g)) {
    const c = decodeURIComponent(l[1].split("/").pop()).trim();
    // Online ("O"), Singapore ("SP") and numeric (VET) codes carry no CRICOS code in earlier reads.
    if (c && !/O$/.test(c) && !/SP$/.test(c) && !/^\d/.test(c) && !codes.includes(c)) codes.push(c);
  }
}
const done = new Set(existsSync(OUT) ? readFileSync(OUT, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).code) : []);
console.log(`${codes.length} codes, ${done.size} already read`);
const afterIdx = process.argv.includes("--after") ? codes.indexOf(process.argv[process.argv.indexOf("--after") + 1]) : -1;
for (const [i, code] of codes.entries()) {
  if (done.has(code) || i <= afterIdx) continue;
  const { status, body } = await get(`${HOST}/courses/2027/${encodeURIComponent(code)}`);
  if (/just a moment|verify you are human/i.test(body.slice(0, 3000))) { console.error(`bot check at ${code}: stopping`); process.exit(3); }
  const m = body.match(/"cricos_code":(null|"([^"]*)")/);
  const t = ((body.match(/<title[^>]*>([^<]*)/) ?? [])[1] ?? "").replace(/ [|—-] La Trobe Handbook.*$/, "").replace(/\s+/g, " ").trim().slice(0, 120);
  appendFileSync(OUT, JSON.stringify({ code, s: status, cr: m ? (m[2] ?? "").trim() || null : "?", t }) + "\n");
}
console.log("done");
