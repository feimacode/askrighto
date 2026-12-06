// Join the in-browser redirect results (code, canonical slug, title) with the guide pairs and DB names; print a markdown table and totals.
import { readFileSync } from 'node:fs'; import pg from 'pg';
const [resF, pairF] = process.argv.slice(2);
const res = JSON.parse(readFileSync(resF, 'utf8')), pairs = Object.fromEntries(JSON.parse(readFileSync(pairF, 'utf8')).map((p) => [p.course.toLowerCase(), p]));
const stop = new Set(['bachelor', 'of', 'and', 'honours', 'degree', 'advanced', 'in', 'the', 'direct', 'entry']);
const toks = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w && !stop.has(w)));
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, options: '-c default_transaction_read_only=on' }); await c.connect();
let ok = 0, fail = 0, review = [];
console.log('| Course code | CRICOS | Canonical URL slug | Matches `-<code>` | Page title (trimmed) | DB name agrees | Result |\n|---|---|---|---|---|---|---|');
for (const [code, slug, title] of res) {
  const p = pairs[code]; let db = p?.db, cricos = p?.cricos ?? 'not in guide';
  if (!p) { const { rows } = await c.query("select cricos_code,name from askrighto.intl_courses where provider_id='00008C' and not expired and name='Bachelor of Business and Information Technology'"); db = rows[0]?.name; cricos = rows.map((r) => r.cricos_code).join('/') + ' (DB lookup by name; not in guide)'; }
  const shape = slug.endsWith('-' + code);
  const st = toks(slug.slice(0, -(code.length + 1))), dt = toks(db ?? '');
  const sub = [...st].every((w) => dt.has(w)) ; const sup = [...dt].every((w) => st.has(w));
  const agree = sub || sup; const good = shape && agree && db;
  if (good) ok++;
  else fail++; if (!agree) review.push(`${code}: slug "${slug}" vs DB "${db}"`);
  console.log(`| ${code.toUpperCase()} | ${cricos} | \`${slug}\` | ${shape ? 'yes' : 'NO'} | ${title.replace(/\|/g, '/').slice(0, 60)} | ${agree ? 'yes' : 'REVIEW'} | ${good ? 'ok' : 'fail: ' + (!shape ? 'slug shape' : 'name differs')} |`);
}
console.log(`\nTOTAL ${res.length} codes: ${ok} ok, ${fail} fail`); if (review.length) console.log('REVIEW\n' + review.join('\n'));
await c.end();
