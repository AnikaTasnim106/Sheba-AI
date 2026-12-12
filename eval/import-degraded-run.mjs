// Turns the file saved by eval/live-run-browser.js (downloadRun) into repo files and a scored report:
//   eval/dataset-degraded/images/*.jpg      the exact images that were sent
//   eval/dataset-degraded/manifest.json     same people, truth and expected answers as eval/dataset, plus the damage
//   eval/results/degraded-<date>-live.jsonl one line per pair: the server's reading and decisions
//   eval/results/DEGRADED.md                the results section, added to EVALUATION.md by score.mjs
//
//   node eval/import-degraded-run.mjs path/to/sheba-degraded-run.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { score, writeEvaluation } from "./score.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const run = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const src = JSON.parse(fs.readFileSync(path.join(here, "dataset/manifest.json"), "utf8"));
const KINDS = ["blur", "glare", "tilt", "dim", "lowres"];
const LABEL = { blur: "Out of focus", glare: "Glare spot", tilt: "Tilted, card smaller in frame", dim: "Dim room with sensor noise", lowres: "Small, heavily compressed copy" };

// 1. images and manifest
const out = path.join(here, "dataset-degraded"); fs.mkdirSync(path.join(out, "images"), { recursive: true });
const cases = src.cases.map((c, i) => {
  const id = c.id.replace(/^p/, "d"), damage = KINDS[i % KINDS.length], images = {};
  for (const w of ["nid", "ssc"]) {
    const file = `${id}-${w}.jpg`, b64 = run.images?.[id]?.[w];
    if (b64) fs.writeFileSync(path.join(out, "images", file), Buffer.from(b64, "base64"));
    images[w] = { ...c.images[w], file, damage, seed: (w === "nid" ? 9000 : 9001) + 2 * i };
  }
  return { ...c, id, source_pair: c.id, damage, images };
});
const manifest = { generated: run.started.slice(0, 10), source: "eval/dataset (same people, truth and expected answers)",
  note: "Photo-like damage applied with eval/degrade-lib.js in the browser: blur, glare, tilt, dim, lowres (8 pairs each). These are the exact images sent in the live run.",
  n: cases.length, cases };
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 1));

// 2. raw results
const date = run.started.slice(0, 10);
const resFile = path.join(here, `results/degraded-${date}-live.jsonl`);
fs.writeFileSync(resFile, run.rows.map(r => JSON.stringify(r)).join("\n") + "\n");

// 3. scores, overall and per kind of damage
const all = score(manifest, run.rows);
fs.writeFileSync(resFile.replace(/\.jsonl$/, "-summary.json"), JSON.stringify(all, null, 1));
const pct = (a, b) => b ? `${(100 * a / b).toFixed(1)}%` : "n/a";
const line = (name, s) => {
  const mm = s.mm, real = mm.tp + mm.fn + mm.deferredPos;
  return `| ${name} | ${s.n} | ${s.ex.correct}/${s.ex.total} (${pct(s.ex.correct, s.ex.total)}) | ${mm.tp}/${real} | ${mm.deferredPos} | ${mm.fn} | ${mm.fp} | ${s.pair.reviewByTier && Object.values(s.pair.reviewByTier).reduce((a, v) => a + v[0], 0)}/${s.n} | **${s.pair.silentErrors.length}**${s.pair.silentErrors.length ? ` (${s.pair.silentErrors.join(", ")})` : ""} |`;
};
const rows = KINDS.map(k => {
  const ids = new Set(cases.filter(c => c.damage === k).map(c => c.id));
  return line(LABEL[k], score({ ...manifest, cases: manifest.cases.filter(c => ids.has(c.id)) }, run.rows.filter(r => ids.has(r.id))));
});
const models = Object.entries(all.models).map(([m, n]) => `${m} (${n})`).join(", ");
const md = `## Damaged photos (live run, ${date})

The same 40 synthetic pairs, each given one kind of photo damage on both images (8 pairs per kind), to see how the
check behaves on the kind of pictures people actually take. Same people, same truth, same expected answers as the
clean run above. Images: \`eval/dataset-degraded/\` (the exact files sent). Answers: \`${path.relative(path.join(here, ".."), resFile)}\`.
Sent one by one from a browser to the production endpoint \`${run.endpoint}\` (rules v2), ${run.started.slice(11, 16)}–${(run.finished || "").slice(11, 16)} UTC.
Pairs scored: **${all.n} of 40**${all.failed.length ? ` · failed and excluded: ${all.failed.map(f => f.id).join(", ")}` : ""} · model(s): ${models || "n/a"}.

| Damage | Pairs | Fields read right | Real mismatches flagged | Sent to review instead | Missed | False alarms | Pairs sent to human review | Silent errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows.join("\n")}
${line("**All damaged**", all)}

"Silent error" means a wrong result shown without a review warning, the outcome that matters most. A field the
system was unsure about and sent to the citizen to check counts as "sent to review", not as a miss.
`;
fs.writeFileSync(path.join(here, "results/DEGRADED.md"), md);

// 4. rebuild EVALUATION.md from the existing clean run (unchanged) plus this section
const runs = fs.readdirSync(path.join(here, "results")).filter(f => /^run-.*\.jsonl$/.test(f)).sort();
const cleanFile = path.join(here, "results", runs.at(-1));
const clean = score(src, fs.readFileSync(cleanFile, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)));
writeEvaluation(src, clean, cleanFile);
console.log(md);
