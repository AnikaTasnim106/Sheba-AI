// End-to-end test of the MCP server: starts mcp/server.mjs as a real MCP host would (stdio), lists the tools and
// calls each one through the protocol. Also checks that the server code cannot reach the network, write files or log.
//   cd mcp && npm install && node test.mjs        exit 1 if any check fails (runs in CI on every push)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const here = path.dirname(fileURLToPath(import.meta.url));
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failed++; };

// ---------- static: what the server code can do ----------
const code = ["server.mjs", "tools.mjs"].map(f => fs.readFileSync(path.join(here, f), "utf8")).join("\n");
ok(!/\bfetch\(|from\s+["']node:(http|https|net|dgram)["']|from\s+["'](axios|node-fetch|undici)["']/.test(code), "MCP code opens no network connection");
ok(!/\b(writeFile|appendFile|createWriteStream|writeFileSync|appendFileSync)\b/.test(code), "MCP code writes no files");
ok(!/\bconsole\.(log|info|warn|error|debug)\b/.test(code), "MCP code logs nothing (stdout is reserved for the protocol)");
ok(!/geminiJSON|extract\(/.test(code), "MCP code calls no AI model");

// ---------- runtime: through the protocol ----------
const client = new Client({ name: "sheba-ai-test", version: "1.0.0" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [path.join(here, "server.mjs")], stderr: "inherit" }));
const call = async (name, args) => {
  const r = await client.callTool({ name, arguments: args });
  return { error: r.isError, text: r.content?.[0]?.text || "", data: r.isError ? null : JSON.parse(r.content[0].text) };
};

const { tools } = await client.listTools();
ok(tools.map(t => t.name).sort().join() === "compare_documents,get_service_guide,search_sources", "server lists exactly 3 tools");
ok(tools.every(t => t.annotations?.readOnlyHint === true && t.annotations?.openWorldHint === false), "every tool is marked read-only and closed-world");

let r = await call("search_sources", { question: "NID te jonmo tarikh bhul, ki korbo?" });
ok(r.data.results.length > 0 && r.data.results[0].service === "nid_correction", "Banglish NID question finds NID correction passages first");
ok(r.data.results.every(x => /^https:\/\//.test(x.source.url) && x.source.verified_on), "every passage carries a source link and verification date");

r = await call("search_sources", { question: "passport fee koto?", location: "bd" });
ok(r.data.results.some(x => x.source.id === "ep_fees" && x.source.type === "official"), "passport fee question returns the official e-passport fee page");

r = await call("search_sources", { question: "trade license kivabe pabo" });
ok(r.data.results.length === 0 && /covers NID correction/.test(r.data.note), "out-of-scope question returns nothing and says so instead of guessing");

r = await call("get_service_guide", { service: "nid_correction" });
ok(r.data.official_portal === "https://services.nidw.gov.bd" && r.data.facts.length >= 5, `NID correction guide: official portal + ${r.data.facts.length} verified facts`);
ok(r.data.facts.every(f => f.applies_to !== "abroad"), "guide for Bangladesh leaves out abroad-only facts");
const abroad = await call("get_service_guide", { service: "nid_correction", location: "abroad" });
ok(abroad.data.facts.some(f => f.applies_to === "abroad"), "guide for abroad includes the mission process");

r = await call("get_service_guide", { service: "passport" });
ok(r.data.fees?.currency === "BDT" && r.data.fees.table["48"]["5"].regular === 4025 && r.data.fees.source.type === "official", "passport guide returns the official BDT fee table (48 pages, 5 years, regular = 4,025)");

r = await call("get_service_guide", { service: "income_tax" });
ok(r.data.income_tax?.tax_free_limit_bdt.general === 400000 && r.data.income_tax.filing_windows.length === 4 && r.data.facts.some(f => f.source.type === "official"), "income tax guide: tax-free limit, four filing windows and official NBR facts");
ok(r.data.income_tax.today_status.window || r.data.income_tax.today_status.note, "income tax guide says which filing window applies today (or that the year is out of range)");
r = await call("search_sources", { question: "income tax return last date kobe?", service: "income_tax" });
ok(r.data.results.length > 0 && r.data.results.some(x => /ডিসেম্বর/.test(x.text) && x.source.id === "nbr_faq"), "income tax deadline question finds the official NBR filing-window passage");

const base = { name_en: "MD. RAHIM UDDIN", name_bn: "মোঃ রহিম উদ্দিন", father: "আব্দুল করিম", mother: "রোকেয়া বেগম", dob: "12 March 1998" };
const ssc = { name_en: "MOHAMMAD RAHIM UDDIN", father: "ABDUL KARIM", mother: "ROKEYA BEGUM", dob: "21/03/1998" };
r = await call("compare_documents", { nid: base, proof: { type: "ssc_certificate", fields: ssc } });
const by = f => r.data.comparisons.find(c => c.field === f);
ok(by("dob").status === "mismatch" && r.data.nid_field_to_correct === "dob", "date of birth 12 vs 21 March is a mismatch to correct");
ok(by("father").status === "match", "Bangla father's name matches the same name in English");
ok(["match", "variant"].includes(by("name_en").status), "MD. and MOHAMMAD are treated as the same name");
ok(r.data.apply_at === "https://services.nidw.gov.bd", "result points to the official portal");

r = await call("compare_documents", { nid: base, proof: { type: "ssc_certificate", fields: { ...ssc, dob: "12-03-1998" } } });
ok(r.data.mismatched_fields.length === 0, "same details in different formats: no mismatch");

r = await call("compare_documents", { nid: base, proof: { type: "ssc_certificate", fields: { ...ssc, dob: { value: "21/03/1998", confidence: "low" } } } });
ok(r.data.comparisons.find(c => c.field === "dob").status === "uncertain" && r.data.review_required, "a low-confidence value is never called a mismatch; it goes to human review");

r = await call("compare_documents", { nid: { ...base, name_en: "RAHIM 1987654321012", nid_number: "1987654321" }, proof: { type: "ssc_certificate", fields: ssc } });
ok(!r.text.includes("1987654321"), "an ID number slipped into the input never comes back in the output");

r = await call("get_service_guide", { service: "trade_license" });
ok(r.error, "unknown service is rejected by the input schema");

await client.close();
console.log(failed ? `\n${failed} check(s) failed` : "\nAll MCP checks passed");
process.exit(failed ? 1 : 0);
