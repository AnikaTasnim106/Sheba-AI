// Cost per document check, from the token counts the live runs recorded (usage returned by /api/vision).
//
//   node eval/cost.mjs eval/results/run-....jsonl [eval/results/degraded-....jsonl ...]
//
// Prices: Gemini API paid tier (Standard), per 1M tokens, from https://aistudio.google.com/docs/pricing
// as checked on 12 December 2026. Output tokens include the model's thinking tokens, which are billed as output.
import fs from "node:fs";

const PRICE = {
  "gemini-3.5-flash-lite": { input: 0.30, output: 2.50 },
  "gemini-3.6-flash": { input: 0.75, output: 3.75 },          // through 31 Dec 2026
  "gemini-3.6-flash@2027": { input: 1.50, output: 7.50 },     // from 1 Jan 2027
  "gemini-2.5-flash": { input: 0.30, output: 2.50 },
};
const BDT_PER_USD = 124.75; // Bangladesh Bank weighted average, 23 Nov 2026
const usd = (m, t) => (t.input * PRICE[m].input + t.output * PRICE[m].output) / 1e6;

const rows = process.argv.slice(2).flatMap(f => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)))
  .filter(r => r.ok && r.usage);
if (!rows.length) { console.log("No rows with usage."); process.exit(1); }

// Actual mix: each photo billed at the price of the model that read it.
const actual = rows.map(r => Object.entries(r.usage.by_model || { [r.model]: r.usage }).reduce((a, [m, t]) => a + usd(m, t), 0));
// Per-photo averages by model, for "what if every photo went to this model".
const per = {};
for (const r of rows) for (const [m, t] of Object.entries(r.usage.by_model || {})) {
  const reads = m === r.model ? 2 : 1; // a model alone in by_model read both photos
  const p = per[m] ||= { input: 0, output: 0, reads: 0 }; p.input += t.input; p.output += t.output; p.reads += reads;
}
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const sorted = [...actual].sort((a, b) => a - b), p95 = sorted[Math.floor(0.95 * (sorted.length - 1))];
const tk = x => `Tk ${(x * BDT_PER_USD).toFixed(2)}`;

console.log(`Checks with token counts: ${rows.length}`);
console.log(`Measured mix: average $${avg(actual).toFixed(5)} (${tk(avg(actual))}), 95th percentile $${p95.toFixed(5)} (${tk(p95)}) per check`);
for (const [m, p] of Object.entries(per)) {
  const check = { input: 2 * p.input / p.reads, output: 2 * p.output / p.reads };
  const lines = [m, ...(m === "gemini-3.6-flash" ? ["gemini-3.6-flash@2027"] : [])].map(k => `${k}: $${usd(k, check).toFixed(5)} (${tk(usd(k, check))})`);
  console.log(`If every photo went to ${m} (${p.reads} photos measured, ${Math.round(check.input)} in / ${Math.round(check.output)} out tokens per check): ${lines.join(" · ")}`);
}
