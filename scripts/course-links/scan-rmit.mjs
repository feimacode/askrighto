#!/usr/bin/env node
// Read RMIT's program pages (plain HTTP, 3.2 s apart; robots.txt sets no crawl delay, disallows /search?* and /archived/programs/, neither of which is touched)
// and append one JSON line per program to a results file: { path, s, plan, cr: [CRICOS codes], t }. The program list comes from RMIT's own sitemap.
// A program page's HTML holds both the domestic and the international text (the view is chosen by a script from the domesticOrInternational cookie), and its plan
// tables print "CRICOS <code>" per plan, so the codes are the same in both views.
// Usage: node scripts/course-links/scan-rmit.mjs results.jsonl    (resumes by skipping paths already in the file)
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const OUT = process.argv[2];
const HOST = "https://www.rmit.edu.au";
const UA = "AskRightoResearchProbe/0.1 (+https://askrighto.com.au; course link index)";
const DELAY = 3200;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  await sleep(DELAY);
  const r = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(60000) });
  return { status: r.status, body: await r.text() };
};

const robots = await (await fetch(`${HOST}/robots.txt`, { headers: { "user-agent": UA } })).text();
if (/^\s*crawl-delay:\s*([4-9]|\d{2,})/im.test(robots) || /^\s*disallow:\s*\/study-with-us/im.test(robots)) throw new Error("robots.txt forbids this or asks for a longer delay");
const sm = await get(`${HOST}/sitemap.xml`);
const paths = [];
for (const m of sm.body.matchAll(/<loc>[^<]*\/study-with-us\/levels-of-study\/([a-z-]+)\/([a-z-]+)\/([a-z0-9-]+-[a-z]{2}\d{3}[a-z0-9]*)<\/loc>/g)) {
  // program pages only (level/type/slug-plan); not online, skill sets or sub-pages
  if (m[1] === "online" || m[2] === "skill-sets" || paths.includes(`${m[1]}/${m[2]}/${m[3]}`)) continue;
  paths.push(`${m[1]}/${m[2]}/${m[3]}`);
}
const done = new Set(existsSync(OUT) ? readFileSync(OUT, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).path) : []);
console.log(`${paths.length} program paths, ${done.size} already read`);
for (const path of paths) {
  if (done.has(path)) continue;
  const { status, body } = await get(`${HOST}/study-with-us/levels-of-study/${path}`);
  if (/just a moment|verify you are human|attention required/i.test(body.slice(0, 3000))) { console.error(`bot check at ${path}: stopping`); process.exit(3); }
  const text = body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const cr = [...new Set([...text.matchAll(/CRICOS\s+(\d{6}[0-9A-Z])\b/g)].map((m) => m[1]))];
  const plan = (path.match(/-([a-z]{2}\d{3}[a-z0-9]*)$/) ?? [])[1] ?? null;
  const t = ((body.match(/<title>([^<]*)/) ?? [])[1] ?? "").replace(/ - RMIT University.*$/, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  appendFileSync(OUT, JSON.stringify({ path, s: status, plan, cr, t }) + "\n");
}
console.log("done");
