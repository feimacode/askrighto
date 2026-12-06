// E3: share of a uni's CRICOS courses (read-only DB) that match a sitemap URL by normalised name. Sitemap files come from e3b scripts.
import pg from 'pg'; import { readFileSync, readdirSync } from 'node:fs';
const dir = process.argv[2];
const locs = (f) => [...readFileSync(f, 'utf8').matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
const norm = (s) => s.toLowerCase().replace(/&amp;/g, ' ').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w && !['of', 'and', 'in', 'the'].includes(w)).join(' ');
const files = (re) => readdirSync(dir).filter((f) => re.test(f)).map((f) => `${dir}/${f}`);
const SM = {
  '00122A': { n: 'RMIT', urls: locs(`${dir}/sitemap-rmit.xml`).filter((u) => /\/(bachelor-degrees|masters-by-coursework|associate-degrees|graduate-diplomas|graduate-certificates|diplomas|vocational-study)[^/]*\/[^/]+$|study-with-us\/levels-of-study\/[^/]+\/[^/]+\/[^/]+$/.test(u)), slugOf: (u) => u.split('/').pop().replace(/-(bp|mc|gc|gd|ad|dp|c|d|ap)\d+[a-z]*$/i, '') },
  '00099F': { n: 'UTS', urls: locs(`${dir}/sitemap-uts.xml`).filter((u) => /\/courses\/[^/]+$/.test(u)), slugOf: (u) => u.split('/').pop() },
  '00098G': { n: 'UNSW', urls: [...locs(`${dir}/sitemap-unsw.xml`), ...locs(`${dir}/sm-www_unsw_edu_au_study_postgraduate_sitemap_xml.xml`)].filter((u) => /\/study\/(undergraduate|postgraduate)\/[^/]+$/.test(u)), slugOf: (u) => u.split('/').pop() },
  '00026A': { n: 'Sydney', urls: files(/^sm-www_sydney/).flatMap(locs).filter((u) => /courses\/courses\/(uc|pc)\/[^/]+\.html$/.test(u)), slugOf: (u) => u.split('/').pop().replace(/\.html$/, '').replace(/\d$/, '') },
  '00025B': { n: 'UQ', urls: [...new Set(files(/^sm-study_uq/).flatMap(locs).filter((u) => /study-options\/programs\/[^/?]+(\?|$)/.test(u)).map((u) => u.split('?')[0]))], slugOf: (u) => u.split('/').pop().replace(/-\d{4}$/, '') },
};
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, options: '-c default_transaction_read_only=on' }); await client.connect();
console.log('uni|sitemap course-like URLs|CRICOS rows (HE, not expired)|rows matched %|distinct names|distinct matched %|level breakdown (bachelor / masters-coursework)');
for (const [pid, cfg] of Object.entries(SM)) {
  const set = new Set(cfg.urls.map((u) => norm(cfg.slugOf(u).replace(/-/g, ' '))));
  const { rows } = await client.query(`select name, level from askrighto.intl_courses where provider_id=$1 and not expired and sector='higher_education' and level !~* 'doctoral|research'`, [pid]);
  const hit = (r) => { const b = r.name.replace(/\[.*?\]/g, ''); return [b, b.replace(/\(.*?\)/g, ''), b.replace(/\(honours\)/i, 'honours'), b.replace(/ - /g, ' ')].some((v) => set.has(norm(v))); };
  const m = rows.filter(hit); const dn = new Set(rows.map((r) => norm(r.name))); const dm = new Set(m.map((r) => norm(r.name)));
  const lv = (re) => { const a = rows.filter((r) => re.test(r.level)); return `${a.length ? (100 * a.filter(hit).length / a.length).toFixed(0) : 'na'}% of ${a.length}`; };
  console.log(`${cfg.n}|${cfg.urls.length}|${rows.length}|${(100 * m.length / rows.length).toFixed(1)}|${dn.size}|${(100 * dm.size / dn.size).toFixed(1)}|${lv(/^Bachelor Degree/)} / ${lv(/Masters Degree \(Coursework\)/)}`);
  console.log('  unmatched samples:', rows.filter((r) => !hit(r)).slice(0, 4).map((r) => r.name).join(' ; '));
}
await client.end();
