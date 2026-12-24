// Tests the privacy promises in PRIVACY.md instead of only stating them. No API key and no network needed.
//   node scripts/privacy-check.mjs        exit 1 if any check fails (runs in CI on every push)
//
// Part A (static): the server code has no way to store or log a photo.
// Part B (runtime): the real /api/vision handler is called with a fake photo while Gemini is stubbed. We record every
//   file write and console call during the request, and plant an ID number in the stubbed AI reply to prove it is removed.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failed++; };
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
const serverFiles = ["api", "lib"].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith(".js")).map(f => `${d}/${f}`));
const server = serverFiles.map(f => [f, read(f)]);

// ---------- Part A: static ----------
ok(server.every(([, s]) => !/\b(writeFile|appendFile|createWriteStream|writeFileSync|appendFileSync|mkdtemp)\b/.test(s)), `no file writes in server code (${serverFiles.join(", ")})`);
ok(server.every(([, s]) => !/\bconsole\.(log|info|warn|error|debug)\b/.test(s)), "no console logging in server code (Vercel keeps function logs)");
ok(server.every(([, s]) => !/from\s+["'](pg|mysql2?|mongodb|mongoose|redis|ioredis|@vercel\/(kv|blob|postgres)|@supabase\/[\w-]+|firebase[\w/-]*)["']/.test(s)), "no database or storage client imported");
const pkg = JSON.parse(read("package.json"));
ok(!pkg.dependencies && !pkg.devDependencies, "the deployed app has zero npm dependencies (nothing else touches the data)");
const allFiles = [];
(function walk(d) { for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
  if ([".git", "node_modules", "dataset", "results"].includes(e.name)) continue;
  const rel = path.join(d, e.name); e.isDirectory() ? walk(rel) : /\.(js|mjs|json|html|md|yml|txt)$/.test(e.name) && allFiles.push(rel);
} })(".");
ok(allFiles.every(f => !/AIza[0-9A-Za-z_\-]{30,}/.test(read(f))), `no Gemini API key in any of ${allFiles.length} repo files`);
const html = read("public/index.html");
ok(!/\b(localStorage|sessionStorage)\b/.test(html), "the browser app keeps nothing in localStorage or sessionStorage");
// "My documents" is the one exception: a scan the citizen chooses to keep, stored only in their own browser (IndexedDB).
const vault = html.slice(html.indexOf("/* ---------------- \"আমার কাগজ\""), html.indexOf("async function vaultLoad"));
ok(vault.length > 0 && html.replace(vault, "").split("indexedDB").length - 1 === 0, "IndexedDB is used only inside the opt-in \"My documents\" block");
ok((html.match(/vaultPut\(/g) || []).length === 2 && /fileIn\?\.addEventListener\("change"/.test(html), "a scan is kept only when the citizen picks a file for \"My documents\" (document-check photos are never kept)");
ok(!/vault[A-Za-z]*\([^)]*\)[^;]*fetch\(|fetch\([^)]*vault/i.test(html) && /id="vaultClear"/.test(html), "kept scans are never sent anywhere, and one button deletes them all");
ok(/function maskPII/.test(html) && /maskPII\(raw/.test(html), "ID-like numbers typed in chat are masked in the browser before sending");
ok(/scrubIds\(/.test(read("lib/doccheck.js")), "AI output passes through scrubIds before it leaves the server");

// ---------- Part B: runtime ----------
process.env.GEMINI_API_KEY = "test-key-not-real";
const PLANTED = "1987654321012", ROLL = "482913"; // a 13-digit NID number and a 6-digit SSC roll number
const writes = [], logs = [];
for (const fn of ["writeFile", "writeFileSync", "appendFile", "appendFileSync", "createWriteStream"]) {
  const orig = fs[fn]; fs[fn] = (...a) => { writes.push([fn, String(a[0])]); return orig.apply(fs, a); };
}
const origFetch = globalThis.fetch;
const sentToAI = []; // every request to the AI provider (each photo is read in its own request)
globalThis.fetch = async (url, opts) => {
  sentToAI.push({ url: String(url), body: JSON.parse(opts.body) });
  const docs = { documents: [
    { index: 0, type: "nid", label_bn: "জাতীয় পরিচয়পত্র", quality: "good", issues: [], has_id_number: true,
      fields: { name_en: { value: "SAMPLE PERSON", conf: "high" }, name_bn: { value: null, conf: "low" }, father: { value: "ABDUL KARIM", conf: "high" }, mother: { value: "SALEHA BEGUM", conf: "high" }, dob: { value: "1998-03-12", conf: "high" } },
      notes_bn: `আইডি ${PLANTED}` },
    { index: 1, type: "ssc_certificate", label_bn: "এসএসসি সনদ", quality: "good", issues: [], has_id_number: true,
      fields: { name_en: { value: "SAMPLE PERSON", conf: "high" }, father: { value: "ABDUL KARIM", conf: "high" }, mother: { value: "SALEHA BEGUM", conf: "high" }, dob: { value: "1998-03-21", conf: "high" } }, notes_bn: `রোল ${ROLL}` }] };
  const one = { documents: [docs.documents[(sentToAI.length - 1) % docs.documents.length]] };
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(one) }] } }] }), { status: 200 });
};
const consoleOrig = {};
for (const k of ["log", "info", "warn", "error", "debug"]) { consoleOrig[k] = console[k]; console[k] = (...a) => logs.push(a.join(" ")); }
const handler = (await import(pathToFileURL(path.join(root, "api/vision.js")).href)).default;
const photo = Buffer.from("fake-jpeg-bytes-for-privacy-test-" + "x".repeat(2000)).toString("base64");
const req = { method: "POST", headers: { "x-forwarded-for": "203.0.113.9" }, socket: {}, body: { images: [{ mime: "image/jpeg", data: photo }, { mime: "image/jpeg", data: photo }] } };
const res = { statusCode: 0, headers: {}, out: "", setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(s) { this.out = s; } };
await handler(req, res);
for (const k of Object.keys(consoleOrig)) console[k] = consoleOrig[k];
globalThis.fetch = origFetch;

ok(res.statusCode === 200, "vision handler answered (Gemini stubbed)");
ok(writes.length === 0, `no file written while handling a photo${writes.length ? `: ${JSON.stringify(writes)}` : ""}`);
ok(logs.length === 0, `nothing printed to the logs while handling a photo${logs.length ? ` (${logs.length} lines)` : ""}`);
ok(!res.out.includes(PLANTED) && !res.out.includes(ROLL), "an ID number and a roll number planted in the AI reply are removed from the response");
ok(!res.out.includes(photo.slice(0, 40)), "the photo is not echoed back in the response");
ok(res.headers["cache-control"] === "no-store", "response is marked no-store (no browser or CDN caching)");
ok(sentToAI.length > 0 && sentToAI.every(r => /generativelanguage\.googleapis\.com/.test(r.url)), "photos go only to the Gemini API endpoint");
ok(sentToAI.length > 0 && sentToAI.every(r => !JSON.stringify(r.body).includes("203.0.113.9")), "the user's IP address is not sent to the AI provider");
ok(sentToAI.length === 2 && sentToAI.every(r => r.body.contents[0].parts.filter(p => p.inlineData).length === 1), "exactly the uploaded photos are sent, each once in its own request, nothing else about the user");

console.log(failed ? `\n${failed} privacy check(s) FAILED` : "\nAll privacy checks passed.");
process.exit(failed ? 1 : 0);
