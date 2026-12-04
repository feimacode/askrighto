// E3: find a site-search URL template by typing "nursing" into the finder page's search box (one interaction per site).
import { pw, CHROMIUM, polite } from './lib.mjs';
const targets = {
  usyd: 'https://www.sydney.edu.au/courses/search.html',
  uts: 'https://www.uts.edu.au/courses',
  uq: 'https://study.uq.edu.au/study-options/programs',
  unsw: 'https://www.unsw.edu.au/study/find-a-degree-or-course',
  rmit: 'https://www.rmit.edu.au/study-with-us/levels-of-study/undergraduate-study',
};
const { chromium } = pw();
const b = await chromium.launch({ executablePath: CHROMIUM });
const ctx = await b.newContext({ locale: 'en-AU' });
for (const [id, url] of Object.entries(targets)) {
  await polite(url);
  const p = await ctx.newPage();
  try {
    await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await p.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    const inputs = await p.$$('input[type=search], input[type=text], input:not([type])');
    let used = null;
    for (const i of inputs) {
      if (!(await i.isVisible())) continue;
      const d = await i.evaluate((e) => (e.placeholder + ' ' + e.name + ' ' + e.id + ' ' + (e.getAttribute('aria-label') ?? '')).toLowerCase());
      if (/search|keyword|course|degree|find|program/.test(d)) { used = { d: d.trim().slice(0, 80), i }; break; }
    }
    if (!used) { console.log(id, 'NO SEARCH BOX FOUND', inputs.length); await p.close(); continue; }
    await used.i.fill('nursing');
    await used.i.press('Enter');
    await p.waitForTimeout(4000);
    await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    const links = await p.$$eval('a', (as) => as.map((a) => [a.innerText.trim().slice(0, 60), a.href]).filter(([t]) => /nursing/i.test(t)).slice(0, 4));
    console.log(JSON.stringify({ id, box: used.d, resultUrl: p.url(), nursingLinks: links }));
  } catch (e) { console.log(id, 'ERR', e.message.split('\n')[0]); }
  await p.close();
}
await b.close();
