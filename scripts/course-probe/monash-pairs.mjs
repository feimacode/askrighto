// Parse "Title / COURSE CODE: X CRICOS CODE: Y" pairs from the Monash 2027 international undergraduate guide text (text extracted outside the repo),
// then check each CRICOS code against intl_courses (read-only). Prints pairs only; no guide prose.
import pg from 'pg'; import { readFileSync } from 'node:fs';
const lines = readFileSync(process.argv[2], 'utf8').split('\n');
const pairs = [];
lines.forEach((l, i) => { const m = l.match(/COURSE CODE:\s*([A-Z]\d{4})\s+CRICOS CODE:\s*([0-9A-Z]{7})/); if (m) pairs.push({ course: m[1], cricos: m[2], title: lines[i - 1].trim() }); });
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, options: '-c default_transaction_read_only=on' }); await c.connect();
let ok = 0, nameDiff = [], missing = [], badFmt = [];
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
for (const p of pairs) {
  const { rows } = await c.query('select name, provider_id, expired from askrighto.intl_courses where cricos_code=$1', [p.cricos]);
  if (!rows.length) { (/[0-9]{6}[A-Z]/.test(p.cricos) ? missing : badFmt).push(p); continue; }
  const r = rows[0];
  if (norm(r.name).startsWith(norm(p.title)) || norm(p.title).startsWith(norm(r.name)) || norm(r.name) === norm(p.title)) ok++; else nameDiff.push({ ...p, db: r.name });
  if (r.provider_id !== '00008C') nameDiff.push({ ...p, db: r.name, provider: r.provider_id });
}
if (process.argv[3]) { const { writeFileSync } = await import('node:fs'); const out = []; for (const p of pairs) { const { rows } = await c.query('select name from askrighto.intl_courses where cricos_code=$1', [p.cricos]); out.push({ ...p, db: rows[0]?.name }); } writeFileSync(process.argv[3], JSON.stringify(out)); }
const dupCourse = pairs.length - new Set(pairs.map((p) => p.course)).size, dupCricos = pairs.length - new Set(pairs.map((p) => p.cricos)).size;
console.log(JSON.stringify({ pairs: pairs.length, nameMatchesDb: ok, dupCourseCodes: dupCourse, dupCricosCodes: dupCricos, notInDb: missing, badFormat: badFmt, nameDiff }, null, 1));
await c.end();
