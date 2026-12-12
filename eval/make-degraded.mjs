// Builds the degraded test set from the 40 synthetic pairs: each pair gets one kind of photo damage
// (blur, glare, tilt, dim, lowres; 8 pairs each), applied to both images. Same people, same truth, same
// expected answers as eval/dataset, so the two runs can be compared directly.
//
//   cd eval && npm install && node make-degraded.mjs      writes dataset-degraded/ (images + manifest.json)
//
// Uses Playwright's Chromium to run eval/degrade-lib.js. The images in the repo are the exact bytes that were sent
// in the live run; rebuilding on another machine can differ by a few JPEG bytes but not visibly.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = JSON.parse(fs.readFileSync(path.join(here, "dataset/manifest.json"), "utf8"));
const out = path.join(here, "dataset-degraded"); fs.mkdirSync(path.join(out, "images"), { recursive: true });

export function plan(manifest) {
  const KINDS = ["blur", "glare", "tilt", "dim", "lowres"];
  return manifest.cases.map((c, i) => ({ src: c, id: c.id.replace(/^p/, "d"), kind: KINDS[i % KINDS.length], seeds: { nid: 9000 + 2 * i, ssc: 9001 + 2 * i } }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}); const page = await browser.newPage();
  await page.setContent("<html><body></body></html>");
  await page.addScriptTag({ content: fs.readFileSync(path.join(here, "degrade-lib.js"), "utf8") });
  const cases = [];
  for (const p of plan(src)) {
    const images = {};
    for (const w of ["nid", "ssc"]) {
      const b64in = fs.readFileSync(path.join(here, "dataset/images", p.src.images[w].file)).toString("base64");
      const b64 = await page.evaluate(async ([b64in, kind, seed]) => {
        const blob = await (await fetch("data:image/jpeg;base64," + b64in)).blob();
        return window.degradeImage(blob, kind, seed);
      }, [b64in, p.kind, p.seeds[w]]);
      const file = `${p.id}-${w}.jpg`;
      fs.writeFileSync(path.join(out, "images", file), Buffer.from(b64, "base64"));
      images[w] = { ...p.src.images[w], file, damage: p.kind, seed: p.seeds[w] };
    }
    cases.push({ ...p.src, id: p.id, source_pair: p.src.id, damage: p.kind, images });
  }
  await browser.close();
  fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), source: "eval/dataset (same people and truth)",
    note: "Photo-like damage applied with eval/degrade-lib.js: blur, glare, tilt, dim, lowres (8 pairs each).", n: cases.length, cases }, null, 1));
  console.log(`Wrote ${cases.length} degraded pairs to ${path.relative(process.cwd(), out)}`);
}
