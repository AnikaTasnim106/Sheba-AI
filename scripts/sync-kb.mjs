// Validates kb/knowledge-base.json and copies it into lib/kb.js (server) and public/index.html (offline fallback),
// so the three can never drift apart. Usage: node scripts/sync-kb.mjs [--check]
//   --check  only validate and report whether the generated copies are up to date (exit 1 if not)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const kb = JSON.parse(fs.readFileSync(path.join(root, "kb/knowledge-base.json"), "utf8"));

// ---------- schema validation ----------
const errors = [];
const SVCS = new Set(["nid_correction", "nid_lost", "passport", "passport_lost", "income_tax", "edu_correction"]);
const SCOPES = new Set(["all", "bd", "abroad"]);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
if (!ISO.test(kb.verified)) errors.push("verified: not YYYY-MM-DD");
for (const [id, s] of Object.entries(kb.sources || {})) {
  if (!s.t) errors.push(`source ${id}: missing title`);
  if (!/^https:\/\//.test(s.u || "")) errors.push(`source ${id}: url must be https`);
  if (!["official", "news"].includes(s.type)) errors.push(`source ${id}: type must be official|news`);
  if (!ISO.test(s.verified || "")) errors.push(`source ${id}: verified must be YYYY-MM-DD`);
  if (s.anchors && !Array.isArray(s.anchors)) errors.push(`source ${id}: anchors must be a list`);
}
const ids = new Set();
for (const c of kb.chunks || []) {
  if (ids.has(c.id)) errors.push(`chunk ${c.id}: duplicate id`); ids.add(c.id);
  if (!SVCS.has(c.svc)) errors.push(`chunk ${c.id}: unknown svc ${c.svc}`);
  if (!SCOPES.has(c.scope)) errors.push(`chunk ${c.id}: unknown scope ${c.scope}`);
  if (!kb.sources[c.src]) errors.push(`chunk ${c.id}: unknown source ${c.src}`);
  if (!c.t || c.t.length < 20) errors.push(`chunk ${c.id}: text too short`);
}
const used = new Set(kb.chunks.map(c => c.src));
for (const id of Object.keys(kb.sources)) if (!used.has(id)) errors.push(`source ${id}: not used by any chunk`);
for (const p of ["48", "64"]) for (const v of ["5", "10"]) for (const d of ["regular", "express", "super"])
  if (!Number.isInteger(kb.passport_fees_bdt_incl_vat?.[p]?.[v]?.[d])) errors.push(`fee ${p}/${v}/${d} missing`);
const tax = kb.income_tax_2026_27;
if (!tax) errors.push("income_tax_2026_27 block missing");
else {
  if (!ISO.test(tax.valid_until || "")) errors.push("income_tax_2026_27.valid_until: not YYYY-MM-DD");
  for (const k of ["general", "women_senior", "disabled", "fighter"]) if (!Number.isInteger(tax.threshold?.[k])) errors.push(`income_tax_2026_27.threshold.${k} missing`);
  if (!Array.isArray(tax.slabs) || !tax.slabs.length || tax.slabs.at(-1)[0] !== null || tax.slabs.slice(0, -1).some(b => !Number.isInteger(b[0]))) errors.push("income_tax_2026_27.slabs: list of [band, percent], the last band must be null");
  if (!Number.isInteger(tax.min_tax) || !Number.isInteger(tax.min_tax_first)) errors.push("income_tax_2026_27: min_tax and min_tax_first must be integers");
  const w = tax.windows || [];
  if (w.length < 2) errors.push("income_tax_2026_27.windows missing");
  w.forEach((x, i) => {
    if (!ISO.test(x.from || "") || !ISO.test(x.to || "") || x.from > x.to) errors.push(`income_tax_2026_27.windows[${i}]: bad dates`);
    if (!["rebate", "none", "extra"].includes(x.kind)) errors.push(`income_tax_2026_27.windows[${i}]: kind must be rebate|none|extra`);
    if (i && w[i - 1].to >= x.from) errors.push(`income_tax_2026_27.windows[${i}]: windows overlap or are out of order`);
  });
  if (w.length && !w.some(x => x.kind === "none")) errors.push("income_tax_2026_27.windows: needs one kind \"none\" (the last extra-tax-free window)");
}
if (errors.length) { console.error("Knowledge base is invalid:\n- " + errors.join("\n- ")); process.exit(1); }

// ---------- generate the shared block ----------
const BN = "০১২৩৪৫৬৭৮৯";
const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const bnDate = iso => { const [y, m, d] = iso.split("-").map(Number); const b = n => String(n).replace(/\d/g, x => BN[x]); return `${b(d)} ${MONTHS[m - 1]} ${b(y)}`; };
const src = Object.fromEntries(Object.entries(kb.sources).map(([id, s]) => [id, { t: s.t, u: s.u, type: s.type, v: bnDate(s.verified) }]));
const lines = [
  `const VERIFIED = ${JSON.stringify(bnDate(kb.verified))};`,
  `const SRC = {`,
  ...Object.entries(src).map(([id, s], i, a) => `  ${id}:${JSON.stringify(s)}${i < a.length - 1 ? "," : ""}`),
  `};`,
  `const KB = [`,
  ...kb.chunks.map((c, i, a) => `  ${JSON.stringify({ id: c.id, svc: c.svc, scope: c.scope, src: c.src, t: c.t })}${i < a.length - 1 ? "," : ""}`),
  `];`,
  `const FEES = ${JSON.stringify(kb.passport_fees_bdt_incl_vat)}; // BDT incl. 15% VAT, inside Bangladesh (official e-passport portal)`,
  `const FEES_USD = ${JSON.stringify(kb.passport_fees_usd_mission)}; // USD, applications through Bangladesh missions`,
  `const TAX = ${JSON.stringify(kb.income_tax_2026_27)}; // individual income tax, tax year 2026-27 (NBR e-Return FAQ + Finance Act 2026 reporting)`,
];
const BEGIN = "/* KB:BEGIN generated from kb/knowledge-base.json by scripts/sync-kb.mjs, do not edit by hand */";
const END = "/* KB:END */";
const block = `${BEGIN}\n${lines.join("\n")}\n${END}`;

let stale = false;
for (const rel of ["lib/kb.js", "public/index.html"]) {
  const file = path.join(root, rel);
  const text = fs.readFileSync(file, "utf8");
  const a = text.indexOf(BEGIN), b = text.indexOf(END);
  if (a < 0 || b < a) { console.error(`${rel}: KB markers not found`); process.exit(1); }
  const next = text.slice(0, a) + block + text.slice(b + END.length);
  if (next === text) { console.log(`${rel}: up to date`); continue; }
  stale = true;
  if (process.argv.includes("--check")) console.log(`${rel}: OUT OF DATE (run node scripts/sync-kb.mjs)`);
  else { fs.writeFileSync(file, next); console.log(`${rel}: updated`); }
}
const official = Object.values(kb.sources).filter(s => s.type === "official").length;
const offChunks = kb.chunks.filter(c => kb.sources[c.src].type === "official").length;
console.log(`OK: ${kb.chunks.length} passages, ${Object.keys(kb.sources).length} sources (${official} official); ${offChunks}/${kb.chunks.length} passages cite an official source.`);
if (stale && process.argv.includes("--check")) process.exit(1);
