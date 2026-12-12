// Re-scores saved readings with the current rules, without calling the AI again: the model's readings stay exactly as
// they were in the run, only lib/doccheck.js's cleaning and decision rules are applied again. Used to show the effect of a
// rule change on the same readings. A re-score is always reported as a re-score, never as a new run.
//
//   node eval/rescore.mjs results/<run>.jsonl <dataset|dataset-degraded> <out-name>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanDocs, decide } from "../lib/doccheck.js";
import { score } from "./score.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const [inFile, set, outName] = process.argv.slice(2);
const manifest = JSON.parse(fs.readFileSync(path.join(here, set, "manifest.json"), "utf8"));
const rows = fs.readFileSync(path.join(here, inFile), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)).map(r => {
  if (!r.ok) return r;
  const docs = r.result.documents.map(d => ({ ...d, fields: Object.fromEntries(Object.entries(d.fields).map(([k, f]) => [k, { value: f.value, conf: f.conf }])) }));
  const res = decide(cleanDocs(docs));
  return { ...r, rescored_from: path.basename(inFile), result: { documents: res.documents, comparisons: res.comparisons, review: res.review } };
});
const out = path.join(here, "results", outName + ".jsonl");
fs.writeFileSync(out, rows.map(r => JSON.stringify(r)).join("\n") + "\n");
const s = score(manifest, rows);
fs.writeFileSync(out.replace(/\.jsonl$/, "-summary.json"), JSON.stringify(s, null, 1));
console.log(`${outName}: fields ${s.ex.correct}/${s.ex.total}, TP ${s.mm.tp} FN ${s.mm.fn} FP ${s.mm.fp} deferred ${s.mm.deferredPos}+${s.mm.deferredNeg}, wrong-but-certain ${s.pair.silentErrors.join(",") || 0}, review pairs ${Object.values(s.pair.reviewByTier).reduce((a, v) => a + v[0], 0)}`);
