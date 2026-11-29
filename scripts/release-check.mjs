// Fails when a served dataset is past its review-by date. Run before a release: npm run release:check
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const rights = JSON.parse(readFileSync(resolve(import.meta.dirname, "../src/core/rights.json"), "utf8"));
const today = new Date().toISOString().slice(0, 10);
const served = ["cleared", "cleared_pending_legal_view"];
const overdue = rights.filter((e) => served.includes(e.status) && e.reviewBy < today);
for (const e of overdue) console.error(`overdue: ${e.datasetId} was due for review by ${e.reviewBy}`);
const legal = rights.filter((e) => e.status === "cleared_pending_legal_view").map((e) => e.datasetId);
if (legal.length) console.log(`note: awaiting the legal view (not yet recorded; public listing waived, see src/core/promotion-waivers.json): ${legal.join(", ")}`);
if (overdue.length) process.exit(1);

// Public listing waivers: Iven chose on 28 Nov 2026 to put every vertical on the public route before the legal views.
// The waiver file keeps that decision visible; without a waiver the old gate applies.
const waivers = JSON.parse(readFileSync(resolve(import.meta.dirname, "../src/core/promotion-waivers.json"), "utf8"));
const waived = new Set(waivers.flatMap((w) => w.verticalIds));
for (const w of waivers) console.log(`note: public listing waived by ${w.decidedBy} on ${w.decidedOn} for ${w.verticalIds.join(", ")}; legal views still open: ${legal.join(", ") || "none"}`);

// Home loans: public listing is blocked until every dataset is cleared, unless waived above.
const publicIds = (process.env.ASKRIGHTO_PUBLIC_VERTICALS ?? "").split(",").map((x) => x.trim());
if (publicIds.includes("home-loans") && !waived.has("home-loans")) {
  const notCleared = rights.filter((e) => ["cdr-banking-live", "cdr-banking-links"].includes(e.datasetId) && e.status !== "cleared");
  for (const e of notCleared) console.error(`home-loans is public but ${e.datasetId} is ${e.status}`);
  if (notCleared.length) process.exit(1);
}
