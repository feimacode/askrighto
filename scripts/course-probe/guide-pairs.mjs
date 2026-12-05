// Guide check: does a guide's extracted text print BOTH a university course code and the CRICOS course code per course?
// Usage: DATABASE_URL=... node guide-pairs.mjs <text file> <provider id>
// Prints counts only (no pairs, no guide text) unless --show N is given (terminal inspection; never commit its output).
import pg from 'pg';
import { readFileSync } from 'node:fs';

const [file, provider, , showN] = process.argv.slice(2);
const text = readFileSync(file, 'utf8');
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, options: '-c default_transaction_read_only=on' });
await c.connect();
const { rows } = await c.query('select cricos_code, name from askrighto.intl_courses where provider_id=$1 and not expired', [provider]);
const db = new Map(rows.map((r) => [r.cricos_code, r.name]));
await c.end();

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const lines = text.split('\n');
const tokenRe = /\b(\d{6}[0-9A-Z])\b/g;
// A "university course code" token: 1-3 letters plus 2-6 digits, or 4-5 digits, not itself a CRICOS-shaped token.
const codeRe = /^(?:[A-Z]{1,3}\d{2,6}[A-Z]?|\d{4,5})$/;
const found = new Map(); // cricos -> {codes:Set, nameHits:number}
for (let i = 0; i < lines.length; i++) {
  for (const m of lines[i].matchAll(tokenRe)) {
    const cr = m[1];
    if (!db.has(cr)) continue;
    const before = lines[i].slice(0, m.index).trim().split(/\s+/).filter(Boolean).pop() ?? '';
    const after = lines[i].slice(m.index + 7).trim().split(/\s+/).filter(Boolean)[0] ?? '';
    const labelled = /CRICOS/i.test(lines[i].slice(Math.max(0, m.index - 40), m.index));
    const code = codeRe.test(before) && !tokenRe.test(before) ? before : null;
    tokenRe.lastIndex = 0;
    const restAfter = norm(lines[i].slice(m.index + 7)).slice(0, 80);
    const restBefore = norm(lines[i].slice(0, m.index));
    const dbWords = norm(db.get(cr)).split(' ').slice(0, 4);
    const nameOk = dbWords.every((w) => restAfter.includes(w)) || dbWords.every((w) => restBefore.includes(w));
    const e = found.get(cr) ?? { codes: new Set(), nameOk: 0, labelled: 0, n: 0 };
    if (code) e.codes.add(code);
    e.nameOk += nameOk ? 1 : 0; e.labelled += labelled ? 1 : 0; e.n++;
    found.set(cr, e);
  }
}
const withCode = [...found.entries()].filter(([, e]) => e.codes.size);
const codeToCricos = new Map();
for (const [cr, e] of withCode) for (const k of e.codes) codeToCricos.set(k, (codeToCricos.get(k) ?? new Set()).add(cr));
const oneToOne = [...codeToCricos.values()].every((s) => s.size === 1) && withCode.every(([, e]) => e.codes.size === 1);
console.log(JSON.stringify({
  file, provider, dbCourses: db.size, cricosCodesFoundInGuide: found.size,
  withAdjacentUniversityCode: withCode.length,
  nameAgrees: withCode.filter(([, e]) => e.nameOk).length,
  labelledCricos: [...found.values()].filter((e) => e.labelled).length,
  oneToOne,
}));
if (showN) for (const [cr, e] of [...found.entries()].slice(0, Number(showN))) console.log(cr, [...e.codes].join('/'), db.get(cr));
