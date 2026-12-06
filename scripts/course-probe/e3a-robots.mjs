import { UNIS } from './unis.mjs'; import { get, botCheck } from './lib.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
for (const u of UNIS) {
  const r = await get(u.origin + '/robots.txt');
  writeFileSync(`${out}/robots-${u.id}.txt`, r.body);
  const sm = [...r.body.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  const dis = r.body.split(/\r?\n/).filter((l) => /^\s*disallow:/i.test(l)).length;
  console.log(`${u.id}|${r.status}|${r.error ?? ''}|final=${r.final}|ctype=${r.headers['content-type']}|server=${r.headers.server ?? ''}|bot=${botCheck(r).join(',')}|disallowLines=${dis}|sitemaps=${sm.join(' ')}`);
}
