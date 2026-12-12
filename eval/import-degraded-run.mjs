// Turns a file saved by eval/live-run-browser.js (downloadRun) into repo files and scored reports.
//
//   node eval/import-degraded-run.mjs <run.json> --tag <name>
//
// Damaged set ("degraded"):
//   eval/dataset-degraded/images/*.jpg + manifest.json   the exact images sent (same people and truth as eval/dataset)
//   eval/results/degraded-<date>-<tag>.jsonl            one line per pair: the server's reading and decisions
// Clean set ("clean"):
//   eval/results/run-<date>-<tag>.jsonl                 becomes the main result in EVALUATION.md (latest run-*.jsonl)
// Both: a -summary.json next to the .jsonl, then eval/results/DEGRADED.md and EVALUATION.md are rebuilt.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { score, writeEvaluation } from "./score.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const src = JSON.parse(fs.readFileSync(path.join(here, "dataset/manifest.json"), "utf8"));
const KINDS = ["blur", "glare", "tilt", "dim", "lowres"];
const LABEL = { blur: "Out of focus", glare: "Glare spot", tilt: "Tilted, card smaller in frame", dim: "Dim room with sensor noise", lowres: "Small, heavily compressed copy" };
const pct = (a, b) => b ? `${(100 * a / b).toFixed(1)}%` : "n/a";
const readRows = f => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l));

export function degradedManifest(date) {
  const cases = src.cases.map((c, i) => {
    const id = c.id.replace(/^p/, "d"), damage = KINDS[i % KINDS.length], images = {};
    for (const w of ["nid", "ssc"]) images[w] = { ...c.images[w], file: `${id}-${w}.jpg`, damage, seed: (w === "nid" ? 9000 : 9001) + 2 * i };
    return { ...c, id, source_pair: c.id, damage, images };
  });
  return { generated: date, source: "eval/dataset (same people, truth and expected answers)",
    note: "Photo-like damage applied with eval/degrade-lib.js in the browser: blur, glare, tilt, dim, lowres (8 pairs each). These are the exact images sent in the live runs.",
    n: cases.length, cases };
}

// One results row per kind of damage, for one run.
function kindRows(manifest, rows) {
  const line = (name, s) => {
    const mm = s.mm, real = mm.tp + mm.fn + mm.deferredPos, review = Object.values(s.pair.reviewByTier).reduce((a, v) => a + v[0], 0);
    return `| ${name} | ${s.n} | ${s.ex.correct}/${s.ex.total} (${pct(s.ex.correct, s.ex.total)}) | ${mm.tp}/${real} | ${mm.deferredPos} | ${mm.fn} | ${mm.fp} | ${review}/${s.n} | **${s.pair.silentErrors.length}**${s.pair.silentErrors.length ? ` (${s.pair.silentErrors.join(", ")})` : ""} |`;
  };
  const out = KINDS.map(k => {
    const ids = new Set(manifest.cases.filter(c => c.damage === k).map(c => c.id));
    return line(LABEL[k], score({ ...manifest, cases: manifest.cases.filter(c => ids.has(c.id)) }, rows.filter(r => ids.has(r.id))));
  });
  const all = score(manifest, rows);
  out.push(line("**All damaged**", all));
  return { table: out.join("\n"), all };
}

export function writeDegradedReport() {
  const dir = path.join(here, "results");
  const files = fs.readdirSync(dir).filter(f => /^degraded-.*\.jsonl$/.test(f)).sort();
  if (!files.length) return;
  const manifest = JSON.parse(fs.readFileSync(path.join(here, "dataset-degraded/manifest.json"), "utf8"));
  const meta = JSON.parse(fs.existsSync(path.join(dir, "runs.json")) ? fs.readFileSync(path.join(dir, "runs.json"), "utf8") : "{}");
  const head = "| Damage | Pairs | Fields read right | Real mismatches flagged | Sent to review instead | Missed | False alarms | Pairs sent to human review | Wrong but shown as certain |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |";
  const parts = files.map(f => {
    const { table, all } = kindRows(manifest, readRows(path.join(dir, f)));
    const m = meta[f] || {};
    return `### ${m.title || f}\n\n${m.how || ""}Answers: \`eval/results/${f}\`. Pairs scored: **${all.n} of 40**${all.failed.length ? ` · failed: ${all.failed.map(x => x.id).join(", ")}` : ""} · model(s): ${Object.entries(all.models).map(([k, n]) => `${k} (${n})`).join(", ")}.\n\n${head}\n${table}\n`;
  });
  fs.writeFileSync(path.join(dir, "DEGRADED.md"), `## Damaged photos

The same 40 synthetic pairs, each given one kind of photo damage on both images (8 pairs per kind), to see how the
check behaves on the kind of pictures people actually take. Same people, same truth, same expected answers as the
clean set. Images: \`eval/dataset-degraded/\` (the exact files sent). "Wrong but shown as certain" (called silent errors earlier) means a
wrong result without a review warning: either a missed mismatch, the dangerous kind, or a false alarm, which the citizen still sees
and must confirm. A field sent to the citizen to check counts as "sent to review", not as a miss.

${parts.join("\n")}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const run = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const tag = arg("--tag", "live"), date = run.started.slice(0, 10), set = run.set || "degraded";
  const name = set === "clean" ? `run-${date}-${tag}.jsonl` : `degraded-${date}-${tag}.jsonl`;
  const resFile = path.join(here, "results", name);
  fs.writeFileSync(resFile, run.rows.map(r => JSON.stringify(r)).join("\n") + "\n");
  const manifest = set === "clean" ? src : degradedManifest(date);
  if (set !== "clean") {
    const out = path.join(here, "dataset-degraded"); fs.mkdirSync(path.join(out, "images"), { recursive: true });
    for (const c of manifest.cases) for (const w of ["nid", "ssc"]) {
      const b64 = run.images?.[c.id]?.[w]; if (!b64) continue;
      const file = path.join(out, "images", c.images[w].file), buf = Buffer.from(b64, "base64");
      if (fs.existsSync(file) && !fs.readFileSync(file).equals(buf)) console.log(`note: ${c.images[w].file} differs from the image already in the repo (kept the new one)`);
      fs.writeFileSync(file, buf);
    }
    if (!fs.existsSync(path.join(out, "manifest.json"))) fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 1));
  }
  const s = score(manifest, run.rows);
  fs.writeFileSync(resFile.replace(/\.jsonl$/, "-summary.json"), JSON.stringify(s, null, 1));
  writeDegradedReport();
  const runs = fs.readdirSync(path.join(here, "results")).filter(f => /^run-.*\.jsonl$/.test(f)).sort();
  const cleanFile = path.join(here, "results", runs.at(-1));
  writeEvaluation(src, score(src, readRows(cleanFile)), cleanFile);
  console.log(`${name}: ${s.n} pairs, fields ${s.ex.correct}/${s.ex.total}, TP ${s.mm.tp} FN ${s.mm.fn} FP ${s.mm.fp} deferred+ ${s.mm.deferredPos}, silent ${s.pair.silentErrors.join(",") || 0}`);
}
