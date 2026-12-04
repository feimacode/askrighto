// E4: domestic vs international mode on one course page. Headless, no bot-check evasion.
// Usage: node e4-modes.mjs uni courseUrl outdir [variantUrl ...]
import { writeFileSync, mkdirSync } from 'node:fs';
import { botCheck, pw, CHROMIUM, polite } from './lib.mjs';
const [uni, base, out, ...variants] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const { chromium } = pw();
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-AU' });
async function load(url) {
  await polite(url); const page = await ctx.newPage();
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    const html = await page.content();
    const text = (await page.evaluate(() => document.body?.innerText ?? '')).replace(/\s+/g, ' ');
    const toggles = await page.evaluate(() => [...document.querySelectorAll('a,button,select,option,input[type=radio],label')].map((e) => ({ tag: e.tagName, text: (e.innerText || e.value || '').trim().slice(0, 60), href: e.getAttribute('href'), checked: e.checked ?? e.getAttribute('aria-selected') ?? e.getAttribute('aria-pressed') })).filter((x) => /(domestic|international|local student|overseas)/i.test(x.text + ' ' + (x.href ?? ''))).slice(0, 12));
    const cookies = (await ctx.cookies()).map((c) => c.name).filter((n) => /intern|domest|student|locale|region|country|geo|type/i.test(n));
    return { url, status: resp?.status(), final: page.url(), bot: botCheck({ headers: resp?.headers() ?? {}, body: html }), text, toggles, cookies };
  } catch (e) { return { url, status: 0, error: e.message.split('\n')[0], text: '', toggles: [], cookies: [] }; } finally { await page.close(); }
}
const KEY = /(atar|selection rank|prerequisite|english|ielts|pte|toefl|pathway|entry requirement|admission|minimum entry|international students?|domestic students?|australian citizen|permanent resident|visa|cricos)/gi;
const sentences = (t) => t.split(/(?<=[.!?])\s+/).filter((s) => KEY.test(s) && !(KEY.lastIndex = 0)).map((s) => s.slice(0, 220));
const res = [];
for (const [i, u] of [base, ...variants].entries()) {
  const r = await load(u); writeFileSync(`${out}/${uni}-m${i}.txt`, r.text.slice(0, 80000));
  const k = [...new Set((r.text.match(KEY) ?? []).map((s) => s.toLowerCase()))];
  res.push({ ...r, text: undefined, textLen: r.text.length, keywords: k, firstEntrySentences: sentences(r.text).slice(0, 6) }); 
  console.log(JSON.stringify(res.at(-1)));
}
// crude diff between first two loads
if (res.length > 1) {
  const a = new Set(readS(`${out}/${uni}-m0.txt`)), b = new Set(readS(`${out}/${uni}-m1.txt`));
  console.log('ONLY_IN_VARIANT1', [...b].filter((x) => !a.has(x)).filter((s) => KEY.test(s) && !(KEY.lastIndex = 0)).slice(0, 8).map((s) => s.slice(0, 200)));
  console.log('ONLY_IN_BASE', [...a].filter((x) => !b.has(x)).filter((s) => KEY.test(s) && !(KEY.lastIndex = 0)).slice(0, 8).map((s) => s.slice(0, 200)));
}
function readS(f) { return require_fs(f).split(/(?<=[.!?])\s+/); }
import { readFileSync } from 'node:fs'; function require_fs(f) { return readFileSync(f, 'utf8'); }
await browser.close();
