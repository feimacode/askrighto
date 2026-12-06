import { get } from './lib.mjs'; import { writeFileSync } from 'node:fs';
const out = process.argv[2];
const list = process.argv.slice(3);
for (const url of list) {
  const r = await get(url, { maxBytes: 30_000_000, timeout: 60000 });
  const name = url.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '_');
  writeFileSync(`${out}/sm-${name}.xml`, r.body);
  console.log(url, r.status, r.bytes, [...r.body.matchAll(/<loc>/g)].length);
}
