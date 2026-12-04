// E1: link audit (no web). Read-only SQL on askrighto_dev. Usage: DATABASE_URL=... node e1-link-audit.mjs
import pg from 'pg';
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
function classify(url, course) {
  if (!url) return 'none';
  let u;
  try { u = new URL(url); } catch { return 'invalid'; }
  const path = u.pathname.replace(/\/+$/, '');
  if (!path && !u.search && !u.hash) return 'home';
  const hay = (path + u.search).toLowerCase();
  if (course && (hay.includes(String(course.code).toLowerCase()) || hay.includes(slug(course.name).slice(0, 30)))) return 'course-specific';
  return 'generic';
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, options: '-c default_transaction_read_only=on' });
await client.connect();
const { rows } = await client.query(`
  select p.id, p.name pname, p.website, c.cricos_code code, c.name cname
  from askrighto.intl_courses c join askrighto.intl_providers p on p.id=c.provider_id
  where not c.expired`);
const byClass = {}, perProv = new Map();
for (const r of rows) {
  const k = classify(r.website, { code: r.code, name: r.cname });
  byClass[k] = (byClass[k] ?? 0) + 1;
  const e = perProv.get(r.id) ?? { id: r.id, name: r.pname, website: r.website, n: 0, cls: classify(r.website) };
  e.n++; perProv.set(r.id, e);
}
const total = rows.length;
const provList = [...perProv.values()].sort((a, b) => b.n - a.n);
const provByClass = {};
for (const p of provList) provByClass[p.cls] = (provByClass[p.cls] ?? 0) + 1;
console.log(JSON.stringify({ total, providersWithCourses: provList.length, courseShare: Object.fromEntries(Object.entries(byClass).map(([k, v]) => [k, { n: v, pct: +(100 * v / total).toFixed(1) }])), providerCounts: provByClass }, null, 2));
let cum = 0;
console.log('\nrank|provider|code|courses|cum%|link class|website');
provList.slice(0, 40).forEach((p, i) => { cum += p.n; console.log(`${i + 1}|${p.name}|${p.id}|${p.n}|${(100 * cum / total).toFixed(1)}|${p.cls}|${p.website ?? ''}`); });
// path shapes for generic links
console.log('\ngeneric-link examples:');
provList.filter((p) => p.cls === 'generic').slice(0, 15).forEach((p) => console.log(`${p.id}|${p.website}`));

console.log('\nDOMESTIC YAML');
const dom = { home: [], finder: [] };
for (const st of readdirSync('data/courses')) for (const f of readdirSync(`data/courses/${st}`)) {
  const y = parse(readFileSync(`data/courses/${st}/${f}`, 'utf8'));
  const pr = y.provider; const cls = classify(pr.coursesUrl);
  dom[cls === 'home' ? 'home' : 'finder'].push(`${st}/${f}:${pr.coursesUrl}${pr.searchUrl ? ' (+searchUrl)' : ''}`);
}
console.log(`files=${dom.home.length + dom.finder.length} home=${dom.home.length} path(finder/generic)=${dom.finder.length}`);
console.log(dom.finder.join('\n'));
await client.end();
