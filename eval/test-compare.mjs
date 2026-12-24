// Unit tests for the deterministic comparison rules (no API key needed). Run: node eval/test-compare.mjs
import assert from "node:assert/strict";
import { compareNames, compareDates, normDate } from "../lib/names.js";
import { decide, cleanDocs } from "../lib/doccheck.js";

let n = 0;
const t = (name, fn) => { fn(); n++; };

t("same English name", () => assert.equal(compareNames("RAHIMA KHATUN", "Rahima  Khatun").status, "match"));
t("English spelling differs", () => assert.equal(compareNames("RAHIMA KHATUN", "RAHEMA KHATUN").status, "mismatch"));
t("MD vs MOHAMMAD is only a variant", () => assert.equal(compareNames("MD. KAMRUL HASAN", "MOHAMMAD KAMRUL HASAN").status, "variant"));
t("MST vs MOSAMMAT", () => assert.equal(compareNames("MST. NASRIN AKTER", "MOSAMMAT NASRIN AKTER").status, "variant"));
const cross = [
  ["আব্দুল করিম", "ABDUL KARIM"], ["সালেহা বেগম", "SALEHA BEGUM"], ["মোঃ রফিকুল ইসলাম", "MD. RAFIQUL ISLAM"],
  ["শাহানাজ পারভীন", "SHAHANAZ PARVIN"], ["জাহিদ হাসান", "ZAHID HASAN"], ["ফাতেমা খাতুন", "FATEMA KHATUN"],
  ["নুরুল আমিন", "NURUL AMIN"], ["ভূপেন্দ্র নাথ দাস", "BHUPENDRA NATH DAS"], ["আব্দুল্লাহ আল মামুন", "ABDULLAH AL MAMUN"],
  ["কামরুন নাহার", "KAMRUN NAHAR"], ["মোছাঃ রোকেয়া বেগম", "MST. ROKEYA BEGUM"], ["শফিকুল ইসলাম", "SHAFIQUL ISLAM"],
];
for (const [bn, en] of cross) t(`cross-script ${en}`, () => assert.ok(["match", "variant"].includes(compareNames(bn, en).status), `${bn} vs ${en}: ${JSON.stringify(compareNames(bn, en))}`));
t("cross-script real difference", () => assert.equal(compareNames("আব্দুল করিম", "ABDUL KADER").status, "mismatch"));
t("cross-script different mother", () => assert.equal(compareNames("সালেহা বেগম", "RASHIDA BEGUM").status, "mismatch"));
t("cross-script near-miss goes to human review, not a verdict", () => assert.equal(compareNames("সালেহা বেগম", "SALMA BEGUM").status, "uncertain"));
t("dates equal across formats", () => assert.equal(compareDates("1998-03-12", "12 Mar 1998").status, "match"));
t("DD/MM/YYYY", () => assert.equal(normDate("21/03/1998"), "1998-03-21"));
t("Bangla digits", () => assert.equal(normDate("২১/০৩/১৯৯৮"), "1998-03-21"));
t("swapped day and month", () => assert.equal(compareDates("1998-03-12", "1998-12-03").detail, "দিন ও মাস উল্টে গেছে"));
t("impossible date is not trusted", () => assert.equal(compareDates("1998-02-30", "1998-02-28").status, "uncertain"));

const doc = (type, f, conf = "high", quality = "good") => ({ index: type === "nid" ? 0 : 1, type, label_bn: type, quality, issues: [], has_id_number: true,
  fields: Object.fromEntries(["name_en", "name_bn", "father", "mother", "dob"].map(k => [k, { value: f[k] ?? null, conf: f[k] == null ? "low" : conf }])) });
const NID = { name_en: "RAHIMA KHATUN", name_bn: "রহিমা খাতুন", father: "আব্দুল করিম", mother: "সালেহা বেগম", dob: "1998-03-12" };
const SSC = { name_en: "RAHIMA KHATUN", father: "ABDUL KARIM", mother: "SALEHA BEGUM", dob: "1998-03-21" };
t("sample pair: one DOB mismatch, no review", () => {
  const r = decide([doc("nid", NID), doc("ssc_certificate", SSC)]);
  assert.deepEqual(r.mismatches.map(m => m.field), ["dob"]); assert.equal(r.review.level, "ok"); assert.equal(r.nid_field_to_correct, "dob");
});
t("low confidence turns a mismatch into uncertain + human review", () => {
  const r = decide([doc("nid", NID), doc("ssc_certificate", SSC, "low")]);
  assert.equal(r.mismatches.length, 0); assert.equal(r.review.level, "human");
});
t("medium confidence difference is not called a mismatch: uncertain + human review (rules v3)", () => {
  const r = decide([doc("nid", NID), doc("ssc_certificate", SSC, "medium")]);
  assert.equal(r.mismatches.length, 0); assert.equal(r.comparisons.find(c => c.field === "dob").status, "uncertain"); assert.equal(r.review.level, "human");
});
t("poor photo forces human review", () => assert.equal(decide([doc("nid", NID), doc("ssc_certificate", SSC, "high", "poor")]).review.level, "human"));
t("unreadable DOB forces human review", () => assert.equal(decide([doc("nid", NID), doc("ssc_certificate", { ...SSC, dob: null })]).review.level, "human"));
t("two proofs that disagree = conflict", () => {
  const brc = { ...doc("birth_certificate", { ...SSC, dob: "1998-03-25" }), index: 2 };
  assert.equal(decide([doc("nid", NID), doc("ssc_certificate", SSC), brc]).comparisons.find(c => c.field === "dob").status, "conflict");
});
t("no NID = blocked", () => assert.equal(decide([doc("ssc_certificate", SSC)]).review.level, "blocked"));
// More proof documents (HSC certificate, board registration card) for NID correction
t("HSC certificate works as proof", () => assert.deepEqual(decide([doc("nid", NID), doc("hsc_certificate", SSC)]).mismatches.map(m => m.field), ["dob"]));
t("registration card without a printed DOB: names compared, DOB not flagged missing", () => {
  const r = decide([doc("nid", NID), doc("registration_card", { ...SSC, dob: null })]);
  assert.equal(r.review.level, "ok"); assert.ok(!r.comparisons.some(c => c.field === "dob"));
});
t("registration card with a DOB: DOB compared too", () => assert.deepEqual(decide([doc("nid", NID), doc("registration_card", SSC)]).mismatches.map(m => m.field), ["dob"]));
t("a passport is not a proof document for NID correction", () => assert.equal(decide([doc("nid", NID), doc("passport", SSC)]).review.level, "blocked"));
// Passport application mode: NID alone fills the form; with the old passport, the two are compared
t("passport mode, NID alone: read only, nothing compared", () => {
  const r = decide([doc("nid", NID)], "passport"); assert.equal(r.review.level, "ok"); assert.equal(r.comparisons.length, 0); assert.equal(r.nid_field_to_correct, null);
});
t("passport mode, NID alone with an unsure read goes to the citizen", () => assert.equal(decide([doc("nid", { ...NID, dob: "1998-03-12" }, "low")], "passport").review.level, "human"));
t("passport mode: old passport DOB differs from NID", () => {
  const r = decide([doc("nid", NID), doc("passport", { name_en: "RAHIMA KHATUN", dob: "1998-03-21" })], "passport");
  assert.deepEqual(r.mismatches.map(m => m.field), ["dob"]); assert.equal(r.review.level, "ok"); assert.match(r.recommendation_bn, /NID অনুযায়ী/);
});
t("passport mode: father not on the passport page is not flagged", () => {
  const r = decide([doc("nid", NID), doc("passport", { name_en: "RAHIMA KHATUN", dob: "1998-03-12" })], "passport");
  assert.equal(r.review.level, "ok"); assert.equal(r.mismatches.length, 0); assert.ok(!r.comparisons.some(c => c.field === "father"));
});
t("passport mode: no NID = blocked", () => assert.equal(decide([doc("passport", SSC)], "passport").review.level, "blocked"));
t("unknown mode falls back to NID correction", () => assert.equal(decide([doc("nid", NID), doc("ssc_certificate", SSC)], "x").mode, "nid"));
t("characters from another script force low confidence (seen in the live evaluation)", () => {
  const d = cleanDocs([{ type: "nid", fields: { father: { value: "জয়\u1293\u120d আবেদীন", conf: "high" } } }])[0];
  assert.equal(d.fields.father.conf, "low");
  assert.equal(cleanDocs([{ type: "nid", fields: { father: { value: "জয়নাল আবেদীন", conf: "high" } } }])[0].fields.father.conf, "high");
});
console.log(`all ${n} comparison tests passed`);
