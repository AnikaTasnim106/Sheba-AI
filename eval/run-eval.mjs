// Runs the production document check (lib/doccheck.js) on every synthetic pair and scores it.
// Needs Node 20+ and a Gemini API key; no npm install.
//
//   GEMINI_API_KEY=your-key node eval/run-eval.mjs            full run (resumes if interrupted)
//   ... --limit 5                                             try the first 5 pairs only
//   ... --delay 8000                                          wait between pairs (free-tier rate limits)
//   ... --new                                                 start a fresh run file instead of resuming
//   node eval/run-eval.mjs --oracle                           no API: feeds the ground truth in as the AI's reading,
//                                                             to check the scoring and rules. Never written to EVALUATION.md.
//
// Raw results: eval/results/run-<date>.jsonl (one line per pair). Then EVALUATION.md is regenerated from them.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkDocuments, decide, cleanDocs } from "../lib/doccheck.js";
import { score, report, writeEvaluation } from "./score.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const has = k => process.argv.includes(k);
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const manifest = JSON.parse(fs.readFileSync(path.join(here, "dataset/manifest.json"), "utf8"));
const cases = manifest.cases.slice(0, +arg("--limit", manifest.cases.length));
const sleep = ms => new Promise(r => setTimeout(r, ms));

if (has("--oracle")) {
  const rows = cases.map(c => {
    const doc = (type, idx, f) => ({ index: idx, type, label_bn: type, quality: "good", issues: [], has_id_number: true,
      fields: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { value: v, conf: "high" }])) });
    const result = decide(cleanDocs([doc("nid", 0, c.truth.nid), doc("ssc_certificate", 1, c.truth.ssc)]));
    return { id: c.id, ok: true, result };
  });
  const s = score(manifest, rows);
  fs.mkdirSync(path.join(here, "results"), { recursive: true });
  fs.writeFileSync(path.join(here, "results/oracle-summary.json"), JSON.stringify(s, null, 1));
  console.log(report(manifest, s, path.join(here, "results/oracle")).split("### 3.")[0]);
  console.log(`ORACLE CHECK (perfect reading): fully correct pairs ${s.pair.fullyCorrect}/${s.n}, silent errors ${s.pair.silentErrors.length}. Not written to EVALUATION.md.`);
  process.exit(s.pair.fullyCorrect === s.n ? 0 : 1);
}

if (!process.env.GEMINI_API_KEY) { console.error("Set GEMINI_API_KEY first (see eval/README.md). Never commit the key."); process.exit(1); }
const dir = path.join(here, "results"); fs.mkdirSync(dir, { recursive: true });
const existing = fs.readdirSync(dir).filter(f => /^run-.*\.jsonl$/.test(f)).sort();
const file = !has("--new") && existing.length ? path.join(dir, existing.at(-1)) : path.join(dir, `run-${new Date().toISOString().slice(0, 16).replace("T", "-").replace(":", "")}.jsonl`);
const done = new Set(fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)).filter(r => r.ok).map(r => r.id) : []);
const delay = +arg("--delay", 6000);
console.log(`Writing to ${path.relative(process.cwd(), file)}; ${done.size} pair(s) already done.`);

for (const c of cases) {
  if (done.has(c.id)) continue;
  const images = ["nid", "ssc"].map(w => ({ mime: "image/jpeg", data: fs.readFileSync(path.join(here, "dataset/images", c.images[w].file)).toString("base64") }));
  let row;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try { const r = await checkDocuments(images); row = { id: c.id, ok: true, model: r.model, ms: r.ms, result: { documents: r.documents, comparisons: r.comparisons, review: r.review } }; break; }
    catch (e) {
      row = { id: c.id, ok: false, error: String(e.status || e.code || e.message).slice(0, 120) };
      if (e.status === 429 || /429|RESOURCE_EXHAUSTED|timeout|aborted/i.test(String(e.message))) { console.log(`  ${c.id}: rate limited or slow, waiting ${20 * attempt}s`); await sleep(20000 * attempt); continue; }
      break;
    }
  }
  fs.appendFileSync(file, JSON.stringify(row) + "\n");
  const st = row.ok ? row.result.comparisons.map(x => `${x.field}:${x.status}`).join(" ") + ` | review=${row.result.review.level}` : `FAILED ${row.error}`;
  console.log(`${c.id} [${c.kind}/${c.tier}] ${st}`);
  await sleep(delay);
}

const rows = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
const latest = Object.values(Object.fromEntries(rows.map(r => [r.id, r]))); // a later retry replaces an earlier failure
const s = score(manifest, latest);
fs.writeFileSync(file.replace(/\.jsonl$/, "-summary.json"), JSON.stringify(s, null, 1));
writeEvaluation(manifest, s, file);
console.log(`\nScored ${s.n}/${manifest.n} pairs. EVALUATION.md updated with these real results.`);
if (s.n < manifest.n) console.log("Some pairs are missing or failed: run the same command again to finish them, then re-check EVALUATION.md.");
