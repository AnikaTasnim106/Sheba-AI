// Re-checks every knowledge-base source page and flags anything that changed, disappeared or went stale.
//
//   node scripts/check-sources.mjs            check all sources against the saved baseline (exit 1 if anything needs a human)
//   node scripts/check-sources.mjs --update   save the current pages as the new baseline (do this after a person has
//                                             re-read the changed pages and updated kb/knowledge-base.json)
//   ... --init-missing                        record a baseline only for sources that have none yet (never overwrites);
//                                             the weekly GitHub workflow uses this and commits the new baselines
//   ... --only ep_fees,nid_fees               check some sources only
//
// Pages built with JavaScript (epassport.gov.bd, services.nidw.gov.bd) need a real browser: install it once with
//   npm install --prefix eval && npx --prefix eval playwright install chromium
// Without it those sources are reported as "needs browser" instead of being skipped silently.
//
// Output: kb/source-check-report.md (human-readable) and kb/source-snapshots.json (baseline hashes and anchor results).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const kb = JSON.parse(fs.readFileSync(path.join(root, "kb/knowledge-base.json"), "utf8"));
const snapFile = path.join(root, "kb/source-snapshots.json");
const snaps = fs.existsSync(snapFile) ? JSON.parse(fs.readFileSync(snapFile, "utf8")) : {};
const UPDATE = process.argv.includes("--update");
const INIT = process.argv.includes("--init-missing");
const only = (() => { const i = process.argv.indexOf("--only"); return i > 0 ? new Set(process.argv[i + 1].split(",")) : null; })();
const STALE_DAYS = 60;
const today = new Date().toISOString().slice(0, 10);

const toText = html => html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#\d+;/g, " ").replace(/\s+/g, " ").trim();
// Ignore parts of a page that change on every visit (clocks, counters, years in footers), so only real edits count.
const stable = t => t.replace(/\b\d{1,2}:\d{2}(:\d{2})?\s*(am|pm)?\b/gi, "").replace(/\b\d+\s+(viewing|views|online)\b/gi, "").replace(/©\s*\d{4}/g, "©");

let browser = null, browserTried = false;
async function getBrowser() {
  if (browserTried) return browser; browserTried = true;
  for (const p of [path.join(root, "eval/node_modules/playwright/index.mjs"), "playwright"]) {
    try {
      const mod = await import(p.startsWith("/") || /^[A-Z]:\\/.test(p) ? pathToFileURL(p).href : p);
      browser = await mod.chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
      return browser;
    } catch {}
  }
  return null;
}

async function fetchText(src) {
  let text = "", how = "fetch", status = 0;
  try {
    const r = await fetch(src.u, { headers: { "user-agent": "Mozilla/5.0 (Sheba AI source checker)" }, signal: AbortSignal.timeout(25000), redirect: "follow" });
    status = r.status;
    if (r.ok) text = toText(await r.text());
  } catch (e) { status = 0; }
  if (src.render === "browser" || text.length < 400) {
    const b = await getBrowser();
    if (!b) return { text, how, status, needsBrowser: src.render === "browser" };
    const page = await b.newPage();
    try {
      const resp = await page.goto(src.u, { waitUntil: "networkidle", timeout: 45000 });
      status = resp?.status() || status; await page.waitForTimeout(1500);
      text = (await page.innerText("body")).replace(/\s+/g, " ").trim(); how = "browser";
    } catch { /* keep whatever fetch got */ } finally { await page.close(); }
  }
  return { text, how, status };
}

const rows = [];
for (const [id, src] of Object.entries(kb.sources)) {
  if (only && !only.has(id)) continue;
  const { text, how, status, needsBrowser } = await fetchText(src);
  const hash = text ? crypto.createHash("sha256").update(stable(text)).digest("hex").slice(0, 16) : null;
  const reached = text.length >= 200 && (status === 0 || (status >= 200 && status < 400));
  const anchorsMissing = reached ? (src.anchors || []).filter(a => !text.includes(a)) : [];
  const prev = snaps[id];
  const age = Math.round((Date.parse(today) - Date.parse(src.verified)) / 864e5);
  let state;
  if (needsBrowser) state = "needs browser";
  else if (status === 404 || status === 410) state = "gone";
  else if ([401, 403, 429].includes(status) || status >= 500) state = "blocked";
  else if (!text || text.length < 200) state = "unreachable";
  else if (anchorsMissing.length) state = "fact missing";
  else if (!prev) state = INIT ? "baseline recorded" : "no baseline";
  // News pages carry "latest news" lists and ads that change daily, so a changed news page is listed, not failed;
  // its key facts are still checked through anchors. Official pages fail the run when they change.
  else if (prev.hash !== hash) state = src.type === "official" ? "changed" : "news page changed";
  else state = "unchanged";
  rows.push({ id, src, state, how, status, hash, anchorsMissing, age, len: text.length });
  console.log(`${state.padEnd(14)} ${id.padEnd(12)} ${how.padEnd(7)} ${String(status).padEnd(4)} ${src.u}`);
  if ((UPDATE || (INIT && !prev)) && hash && reached && !anchorsMissing.length) snaps[id] = { hash, length: text.length, checked: today, how };
}
if (browser) await browser.close();
if ((UPDATE || INIT) && Object.keys(snaps).length) { fs.writeFileSync(snapFile, JSON.stringify(snaps, null, 1) + "\n"); console.log("Baselines saved to kb/source-snapshots.json"); }

const needsHuman = rows.filter(r => !["unchanged", "no baseline", "baseline recorded"].includes(r.state) || r.age > STALE_DAYS);
const ACTION = {
  "changed": "Page text changed since the baseline. Re-read it, update the passages that cite it, set its `verified` date, then run with --update.",
  "news page changed": "A news page changed, usually only its lists of other stories. Re-read it if its passage matters for the demo; no failure is raised for this.",
  "fact missing": "A key fact (anchor) is no longer on the page. The fee, rule or wording may have changed: check before the next demo.",
  "unreachable": "Page did not load. Retry later; if it stays down, find a replacement source.",
  "blocked": "The site refused this checker (HTTP 403/429/5xx). Some Bangladeshi government sites block foreign cloud servers such as GitHub's runners. Run `node scripts/check-sources.mjs` from a computer in Bangladesh to check these pages.",
  "gone": "Page returns 404/410. Replace this source.",
  "needs browser": "JavaScript page: install Playwright (see top of this script) to check it.",
  "no baseline": "First check: run with --update to record the baseline.",
};
const md = `# Source check report

Generated by \`node scripts/check-sources.mjs\` on ${today}. ${rows.length} sources checked; **${needsHuman.length} need a person to look**.
A source is also flagged when its last human verification is older than ${STALE_DAYS} days.

| Source | Type | Last verified | Days | Status | Missing facts |
| --- | --- | --- | --- | --- | --- |
${rows.map(r => `| [${r.id}](${r.src.u}) | ${r.src.type} | ${r.src.verified} | ${r.age}${r.age > STALE_DAYS ? " (stale)" : ""} | ${r.state} | ${r.anchorsMissing.map(a => `\`${a}\``).join(", ") || "-"} |`).join("\n")}

## What to do
${[...new Set(needsHuman.map(r => r.state))].map(s => `- **${s}**: ${ACTION[s] || "Re-verify by hand and update the verified date."}`).join("\n") || "- Nothing. All sources match their baseline."}
`;
fs.writeFileSync(path.join(root, "kb/source-check-report.md"), md);
console.log(`\n${needsHuman.length} source(s) need attention. Report: kb/source-check-report.md`);
process.exit(needsHuman.some(r => ["changed", "fact missing", "gone"].includes(r.state)) ? 1 : 0);
