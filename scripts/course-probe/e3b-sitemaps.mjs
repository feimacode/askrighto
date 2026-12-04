import { get } from './lib.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const locs = (x) => [...x.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
const targets = { rmit: 'https://www.rmit.edu.au/sitemap.xml', usyd: 'https://www.sydney.edu.au/sitemap.xml', uts: 'https://www.uts.edu.au/sitemap.xml', uq: 'https://study.uq.edu.au/sitemap.xml', unsw: 'https://www.unsw.edu.au/study/undergraduate.sitemap.xml' };
for (const [id, url] of Object.entries(targets)) {
  const r = await get(url, { maxBytes: 30_000_000, timeout: 60000 });
  writeFileSync(`${out}/sitemap-${id}.xml`, r.body);
  const l = locs(r.body);
  console.log(`${id}|${r.status}|${r.bytes}B|locs=${l.length}|index=${/<sitemapindex/.test(r.body)}|${l.slice(0, 4).join(' ')}`);
}
