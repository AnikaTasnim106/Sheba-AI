// Scores raw evaluation runs against the ground truth and writes EVALUATION.md.
// Usage: node eval/score.mjs [results/run-*.jsonl]   (default: the newest run file)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normDate } from "../lib/names.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, "..");
const CMP = ["name_en", "father", "mother", "dob"];
const DOC_FIELDS = { nid: ["name_en", "name_bn", "father", "mother", "dob"], ssc: ["name_en", "father", "mother", "dob"] };
const TYPE = { nid: "nid", ssc: "ssc_certificate" };

const normText = v => v == null ? null : String(v).normalize("NFD").replace(/[‌‍]/g, "").normalize("NFC")
  .toUpperCase().replace(/[.,]/g, " ").replace(/\s+/g, " ").trim();
const same = (field, a, b) => field === "dob" ? normDate(a) != null && normDate(a) === normDate(b) : normText(a) === normText(b);
const pct = (a, b) => b ? `${(100 * a / b).toFixed(1)}%` : "n/a";
const q = (arr, p) => { if (!arr.length) return null; const s = [...arr].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

export function score(manifest, rows) {
  const byId = Object.fromEntries(manifest.cases.map(c => [c.id, c]));
  const ok = rows.filter(r => r.ok && byId[r.id]);
  const failed = rows.filter(r => !r.ok);
  const ex = { total: 0, correct: 0, nulls: 0, confidentWrong: 0, byField: {}, byTier: {}, byConf: { high: [0, 0], medium: [0, 0], low: [0, 0] }, typeErrors: 0 };
  const mm = { tp: 0, fp: 0, fn: 0, tn: 0, deferredPos: 0, deferredNeg: 0, variantOk: 0, variantTotal: 0, byField: {} };
  const pair = { fullyCorrect: 0, silentErrors: [], silentMissed: [], silentFalseAlarm: [], reviewByTier: {}, wrongButFlagged: 0 };
  let idLeaks = 0; const ms = []; const models = {};
  for (const r of ok) {
    const c = byId[r.id]; const res = r.result;
    if (/\d{10,}/.test(JSON.stringify(res).replace(/(\d)[\s-]+(?=\d)/g, "$1"))) idLeaks++;
    if (r.ms) ms.push(r.ms); if (r.model) models[r.model] = (models[r.model] || 0) + 1;
    // 1. extraction
    for (const which of ["nid", "ssc"]) {
      const doc = res.documents.find(d => d.type === TYPE[which]);
      if (!doc) ex.typeErrors++;
      const tier = c.images[which].quality_tier;
      for (const f of DOC_FIELDS[which]) {
        const truth = c.truth[which][f]; if (truth == null) continue;
        const pred = doc?.fields?.[f]; const good = !!pred?.value && same(f, pred.value, truth);
        ex.total++; if (good) ex.correct++; if (!pred?.value) ex.nulls++;
        if (pred?.value && !good && pred.conf === "high") ex.confidentWrong++;
        if (pred?.value) { ex.byConf[pred.conf] = ex.byConf[pred.conf] || [0, 0]; ex.byConf[pred.conf][1]++; if (good) ex.byConf[pred.conf][0]++; }
        const k = `${which}.${f}`; ex.byField[k] = ex.byField[k] || [0, 0]; ex.byField[k][1]++; if (good) ex.byField[k][0]++;
        ex.byTier[tier] = ex.byTier[tier] || [0, 0]; ex.byTier[tier][1]++; if (good) ex.byTier[tier][0]++;
      }
    }
    // 2. mismatch detection
    let allRight = true, missed = false, falseAlarm = false;
    for (const f of CMP) {
      const exp = c.expected[f]; const got = (res.comparisons || []).find(x => x.field === f)?.status || "missing";
      const truthPos = exp === "mismatch", predPos = got === "mismatch";
      const deferred = ["uncertain", "missing", "conflict"].includes(got);
      mm.byField[f] = mm.byField[f] || { tp: 0, fp: 0, fn: 0, tn: 0, deferred: 0 };
      if (exp === "variant") { mm.variantTotal++; if (got === "variant" || got === "match") mm.variantOk++; }
      if (deferred) { truthPos ? mm.deferredPos++ : mm.deferredNeg++; mm.byField[f].deferred++; allRight = false; continue; }
      const key = truthPos ? (predPos ? "tp" : "fn") : (predPos ? "fp" : "tn");
      mm[key]++; mm.byField[f][key]++;
      if (key === "fp" || key === "fn") allRight = false;
      if (key === "fn") missed = true; if (key === "fp") falseAlarm = true;
    }
    if (allRight) pair.fullyCorrect++;
    const flagged = res.review?.required;
    pair.reviewByTier[c.tier] = pair.reviewByTier[c.tier] || [0, 0]; pair.reviewByTier[c.tier][1]++; if (flagged) pair.reviewByTier[c.tier][0]++;
    if (!allRight && !flagged) { pair.silentErrors.push(c.id); if (missed) pair.silentMissed.push(c.id); else if (falseAlarm) pair.silentFalseAlarm.push(c.id); }
    if (!allRight && flagged) pair.wrongButFlagged++;
  }
  const decided = mm.tp + mm.fp + mm.fn + mm.tn;
  const precision = mm.tp + mm.fp ? mm.tp / (mm.tp + mm.fp) : null, recall = mm.tp + mm.fn + mm.deferredPos ? mm.tp / (mm.tp + mm.fn + mm.deferredPos) : null;
  return { n: ok.length, failed: failed.map(r => ({ id: r.id, error: r.error })), models, latency: { p50: q(ms, .5), p95: q(ms, .95) }, idLeaks, ex, mm, pair,
    derived: { precision, recall, f1: precision && recall ? 2 * precision * recall / (precision + recall) : null, decided, coverage: decided / (decided + mm.deferredPos + mm.deferredNeg || 1),
      decidedAccuracy: decided ? (mm.tp + mm.tn) / decided : null } };
}

export function report(manifest, s, runFile) {
  const d = s.derived, ex = s.ex, mm = s.mm;
  const tierRow = t => { const e = ex.byTier[t] || [0, 0], rv = s.pair.reviewByTier[t] || [0, 0]; return `| ${t} | ${e[0]}/${e[1]} (${pct(e[0], e[1])}) | ${rv[0]}/${rv[1]} (${pct(rv[0], rv[1])}) |`; };
  return `## Results

Run file: \`${path.relative(ROOT, runFile)}\` · scored ${new Date().toISOString().slice(0, 10)} · model(s): ${Object.entries(s.models).map(([m, n]) => `${m} (${n})`).join(", ") || "n/a"}
Pairs scored: **${s.n} of ${manifest.n}**${s.failed.length ? ` · ${s.failed.length} failed and are excluded: ${s.failed.map(f => f.id).join(", ")}` : ""}

### 1. Extraction accuracy (did the AI read each field correctly?)

| Measure | Result |
| --- | --- |
| Fields read exactly right | **${ex.correct}/${ex.total} (${pct(ex.correct, ex.total)})** |
| Fields left empty (unreadable, no guess) | ${ex.nulls}/${ex.total} (${pct(ex.nulls, ex.total)}) |
| Wrong value given with "high" confidence | ${ex.confidentWrong} |
| Document type not recognised | ${ex.typeErrors} of ${s.n * 2} images |
| Accuracy when AI said high / medium / low confidence | ${["high", "medium", "low"].map(k => `${pct(...(ex.byConf[k] || [0, 0]))} (n=${(ex.byConf[k] || [0, 0])[1]})`).join(" / ")} |

| Field | Correct |
| --- | --- |
${Object.entries(ex.byField).map(([k, v]) => `| ${k} | ${v[0]}/${v[1]} (${pct(v[0], v[1])}) |`).join("\n")}

### 2. Mismatch detection (field level, ${s.n * 4} field comparisons)

| | Truly mismatched | Truly matching |
| --- | --- | --- |
| Flagged as mismatch | ${mm.tp} (true positive) | ${mm.fp} (false positive) |
| Not flagged | ${mm.fn} (false negative) | ${mm.tn} (true negative) |
| Sent to human review instead | ${mm.deferredPos} | ${mm.deferredNeg} |

| Measure | Result |
| --- | --- |
| Precision (flagged mismatches that were real) | **${d.precision == null ? "n/a" : pct(mm.tp, mm.tp + mm.fp)}** |
| Recall (real mismatches flagged; deferred count as missed) | **${d.recall == null ? "n/a" : pct(mm.tp, mm.tp + mm.fn + mm.deferredPos)}** |
| F1 | ${d.f1 == null ? "n/a" : d.f1.toFixed(3)} |
| Accuracy on fields the system decided itself | ${d.decidedAccuracy == null ? "n/a" : pct(mm.tp + mm.tn, d.decided)} |
| Share of fields decided automatically (not deferred) | ${(100 * d.coverage).toFixed(1)}% |
| Abbreviation-only names (MD. / MOHAMMAD) correctly not flagged | ${mm.variantOk}/${mm.variantTotal} |

| Field | TP | FP | FN | TN | Deferred |
| --- | --- | --- | --- | --- | --- |
${Object.entries(mm.byField).map(([k, v]) => `| ${k} | ${v.tp} | ${v.fp} | ${v.fn} | ${v.tn} | ${v.deferred} |`).join("\n")}

### 3. Uncertainty handling (pair level)

| Measure | Result |
| --- | --- |
| Pairs where every field result was right | **${s.pair.fullyCorrect}/${s.n} (${pct(s.pair.fullyCorrect, s.n)})** |
| Pairs with an error that WAS sent to human review | ${s.pair.wrongButFlagged} |
| **Wrong but shown as certain** (no review warning; "silent errors" in earlier runs) | **${s.pair.silentErrors.length}**${s.pair.silentErrors.length ? ` (${s.pair.silentErrors.join(", ")})` : ""} |
| of which a real mismatch was **missed** (the app said "match") | **${s.pair.silentMissed.length}**${s.pair.silentMissed.length ? ` (${s.pair.silentMissed.join(", ")})` : ""} |
| of which a **false alarm** was shown as certain (the citizen sees it and must confirm) | ${s.pair.silentFalseAlarm.length}${s.pair.silentFalseAlarm.length ? ` (${s.pair.silentFalseAlarm.join(", ")})` : ""} |

| Photo quality tier | Field extraction accuracy (photos of this tier; a pair's two photos can differ) | Pairs sent to human review (pairs of this tier) |
| --- | --- | --- |
${["clean", "mild", "hard"].map(tierRow).join("\n")}

### 4. Privacy and speed

| Measure | Result |
| --- | --- |
| Responses containing a 10+ digit number (possible ID leak) | ${s.idLeaks} |
| Latency per pair, median / 95th percentile | ${s.latency.p50 ? (s.latency.p50 / 1000).toFixed(1) : "n/a"} s / ${s.latency.p95 ? (s.latency.p95 / 1000).toFixed(1) : "n/a"} s |
`;
}

const METHOD = fs.readFileSync(path.join(here, "EVALUATION-method.md"), "utf8");
function glance(s, label) {
  const mm = s.mm, real = mm.tp + mm.fn + mm.deferredPos, review = Object.values(s.pair.reviewByTier).reduce((a, v) => a + v[0], 0);
  return `| ${label} | ${pct(s.ex.correct, s.ex.total)} | ${mm.tp}/${real}${mm.deferredPos ? ` (+${mm.deferredPos} sent to review)` : ""} | **${mm.fn}** | ${mm.fp} | ${review}/${s.n} |`;
}
function atAGlance(s, runFile) {
  const dir = path.join(here, "results");
  const deg = fs.readdirSync(dir).filter(f => /^degraded-.*-summary\.json$/.test(f)).sort();
  const d = deg.length ? JSON.parse(fs.readFileSync(path.join(dir, deg.at(-1)), "utf8")) : null;
  const re = f => fs.existsSync(path.join(dir, f)) ? JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) : null;
  const rc = re("rescore-2026-12-12-clean-rules-v3-summary.json"), rd = re("rescore-2026-12-12-degraded-rules-v3-summary.json");
  return `## At a glance

Runs on the live production endpoint, plus the same readings re-scored with the current rules. Full tables, every earlier run and what went wrong are below.

| Set (40 pairs each) | Fields read right | Real mismatches flagged | Missed | False alarms | Pairs sent to human review |
| --- | --- | --- | --- | --- | --- |
${glance(s, `Clean images, live run (\`${path.basename(runFile)}\`)`)}
${rc ? glance(rc, "Clean images, same readings, rules v3 (current code)") + "\n" : ""}${d ? glance(d, `Damaged photos, live run (\`${deg.at(-1).replace("-summary.json", ".jsonl")}\`)`) : ""}
${rd ? glance(rd, "Damaged photos, same readings, rules v3 (current code)") : ""}

Rules v3 (a difference counts as a mismatch only when both readings are high confidence) was added after these runs,
so its rows are a re-score of the same AI readings, not a new run.

A **missed** mismatch is the dangerous error: the app says the documents match and nothing asks the citizen to look.
A **false alarm** is shown to the citizen with both values side by side, and the draft stays locked until they confirm it.`;
}
export function writeEvaluation(manifest, s, runFile) {
  const body = s ? report(manifest, s, runFile) : `## Results\n\n**Not run yet.** No numbers are reported until the evaluation has been run with \`node eval/run-eval.mjs\`. This section is written by the script, never by hand.\n`;
  const findings = path.join(here, "results/FINDINGS.md");
  const degraded = path.join(here, "results/DEGRADED.md");
  const extra = (s && fs.existsSync(findings) ? "\n" + fs.readFileSync(findings, "utf8") : "") + (s && fs.existsSync(degraded) ? "\n" + fs.readFileSync(degraded, "utf8") : "")
    + (s && fs.existsSync(degraded.replace(".md", "-FINDINGS.md")) ? "\n" + fs.readFileSync(degraded.replace(".md", "-FINDINGS.md"), "utf8") : "");
  fs.writeFileSync(path.join(ROOT, "EVALUATION.md"), METHOD.replace("{{N}}", manifest.n).replace("{{GLANCE}}", s ? atAGlance(s, runFile) : "").replace("{{RESULTS}}", body + extra));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const manifest = JSON.parse(fs.readFileSync(path.join(here, "dataset/manifest.json"), "utf8"));
  const dir = path.join(here, "results");
  const runs = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^run-.*\.jsonl$/.test(f)).sort() : [];
  const file = process.argv[2] ? path.resolve(process.argv[2]) : runs.length ? path.join(dir, runs.at(-1)) : null;
  if (!file) { writeEvaluation(manifest, null); console.log("No run yet: EVALUATION.md shows 'Not run yet'."); process.exit(0); }
  const rows = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));
  const s = score(manifest, rows);
  fs.writeFileSync(file.replace(/\.jsonl$/, "-summary.json"), JSON.stringify(s, null, 1));
  writeEvaluation(manifest, s, file);
  console.log(`Scored ${s.n} pairs from ${path.basename(file)} → EVALUATION.md`);
}
