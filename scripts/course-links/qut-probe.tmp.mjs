import { readFileSync } from "node:fs";
const L = readFileSync(process.argv[2], "utf8").split("\n");
const out = [];
L.forEach((l, i) => {
  const m = l.match(/^CRICOS (\d{6}[0-9A-Z])\s*$/);
  if (!m) return;
  const c = L[i + 1]?.match(/^Course code ([A-Z]{2}\d{2})/);
  let name = null;
  for (let j = i - 1; j > Math.max(0, i - 90); j--) if (/^(Bachelor|Master|Graduate|Diploma|Associate|Doctor|Juris)/i.test(L[j].trim())) { name = L[j].trim(); break; }
  out.push([m[1], c?.[1], name]);
});
console.log(out.length);
for (const o of out.slice(0, 60)) console.log(o.join(" | "));
