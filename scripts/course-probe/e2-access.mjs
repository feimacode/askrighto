// E2: access check. Plain fetch + headless Playwright for each target. Never solves or evades a bot check.
// Usage: node e2-access.mjs targets.json outdir   (targets: [{uni, kind, url}])
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { get, botCheck, textOf, pw, CHROMIUM, polite } from './lib.mjs';
const [tf, out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const targets = JSON.parse(readFileSync(tf, 'utf8'));
const { chromium } = pw();
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const REQ = /(entry requirement|admission requirement|selection rank|atar|prerequisite|english (language )?(requirement|proficiency)|ielts|minimum entry|assumed knowledge)/gi;
const rows = [];
for (const t of targets) {
  const plain = await get(t.url);
  const ptext = textOf(plain.body);
  const page = await ctx.newPage();
  await polite(t.url);
  let h = { status: 0 };
  try {
    const resp = await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForLoadState('networkidle', { timeout: 12000 }).catch(() => {});
    const html = await page.content();
    const text = (await page.evaluate(() => document.body?.innerText ?? '')).replace(/\s+/g, ' ');
    h = { status: resp?.status() ?? 0, final: page.url(), title: await page.title(), bot: botCheck({ headers: resp?.headers() ?? {}, body: html }), textLen: text.length, reqHits: [...new Set((text.match(REQ) ?? []).map((s) => s.toLowerCase()))], head: text.slice(0, 300) };
    writeFileSync(`${out}/${t.uni}-${t.kind}.txt`, text.slice(0, 60000));
  } catch (e) { h = { status: 0, error: e.message.split('\n')[0] }; }
  await page.close();
  const row = { ...t, plain: { status: plain.status, error: plain.error, bot: botCheck(plain), textLen: ptext.length, reqHits: [...new Set((ptext.match(REQ) ?? []).map((s) => s.toLowerCase()))], title: (plain.body.match(/<title[^>]*>([^<]*)/i) ?? [])[1]?.trim() }, headless: h };
  rows.push(row); console.log(JSON.stringify(row));
}
writeFileSync(`${out}/e2-${tf.split('/').pop()}`, JSON.stringify(rows, null, 1));
await browser.close();
