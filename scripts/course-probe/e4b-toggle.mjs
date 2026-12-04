// E4: click the site's own domestic/international control, record URL/cookie/storage change, text diff, and stickiness on a second page.
// Usage: node e4b-toggle.mjs uni courseUrl secondUrl "<regex of control text>" outdir
import { writeFileSync, mkdirSync } from 'node:fs';
import { pw, CHROMIUM, polite } from './lib.mjs';
const [uni, url1, url2, ctlRe, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const { chromium } = pw();
const b = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await b.newContext({ locale: 'en-AU', viewport: { width: 1280, height: 900 } });
const p = await ctx.newPage();
const KEY = /(atar|selection rank|prerequisite|english|ielts|pte|pathway|entry requirement|admission|minimum|visa|fees?|\$)/i;
const snap = async () => {
  const text = (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  const ls = await p.evaluate(() => Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter((k) => /intern|domest|student|region|type/i.test(k)));
  const ck = (await ctx.cookies()).filter((c) => /intern|domest|student|region|type/i.test(c.name)).map((c) => `${c.name}=${c.value.slice(0, 30)}`);
  return { url: p.url(), text, ls, ck };
};
const sents = (t) => new Set(t.split(/(?<=[.!?])\s+|\s{2,}/).map((s) => s.trim()).filter((s) => s.length > 12));
await polite(url1);
await p.goto(url1, { waitUntil: 'domcontentloaded', timeout: 30000 });
await p.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
const before = await snap();
const re = new RegExp(ctlRe, 'i');
const cands = await p.$$('button, a, [role=tab], label');
let clicked = null;
for (const c of cands) {
  const t = ((await c.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
  if (re.test(t) && t.length < 60) {
    try {
      if (!(await c.isVisible())) {
        const par = await c.evaluateHandle((e) => e.closest('[aria-haspopup],details,nav')).catch(() => null);
      }
      await c.click({ timeout: 4000, force: false }); clicked = t; break;
    } catch { /* try next */ }
  }
}
await p.waitForTimeout(3000);
await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
const after = await snap();
const a = sents(before.text), z = sents(after.text);
const only = (x, y) => [...x].filter((s) => !y.has(s) && KEY.test(s)).slice(0, 10).map((s) => s.slice(0, 200));
let second = null;
if (url2) {
  await polite(url2);
  await p.goto(url2, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  second = await snap();
}
writeFileSync(`${out}/${uni}-toggle.txt`, JSON.stringify({ before: { ...before, text: before.text.slice(0, 3000) }, after: { ...after, text: after.text.slice(0, 3000) } }, null, 1));
console.log(JSON.stringify({ uni, clicked, urlBefore: before.url, urlAfter: after.url, cookiesBefore: before.ck, cookiesAfter: after.ck, storageAfter: after.ls, textChanged: before.text !== after.text, onlyBefore: only(a, z), onlyAfter: only(z, a), secondPage: second && { url: second.url, cookies: second.ck, indicator: (second.text.match(/(viewing[^.]{0,60}|I'm an? [a-z]+ student|domestic student|international student)/i) ?? [])[0], sameTextAsAfterMode: null } }, null, 1));
await b.close();
