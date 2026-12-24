// Document check pipeline, used by api/vision.js AND by the evaluation (eval/run-eval.mjs), so the numbers in
// EVALUATION.md measure exactly the code that runs in production.
//
//   1. extract  (AI)  Gemini reads each photo: document type, fields AS PRINTED, a confidence per field, image quality.
//   2. compare  (code) deterministic rules compare NID vs proof document field by field (lib/names.js).
//   3. decide   (code) confidence + quality + conflicts decide whether the result can be trusted or needs human review.
//
// The AI never decides what is a mismatch; it only reads. Every decision after reading is reproducible.
import { geminiJSON, scrubIds } from "./gemini.js";
import { compareNames, compareDates, normDate } from "./names.js";

export const FIELDS = ["name_en", "name_bn", "father", "mother", "dob"];
export const FIELD_BN = { name_en: "নাম (ইংরেজি)", name_bn: "নাম (বাংলা)", father: "পিতার নাম", mother: "মাতার নাম", dob: "জন্ম তারিখ" };
// Which fields each document type normally prints. A field expected on both documents but unreadable is a problem.
const EXPECTED = {
  nid: ["name_en", "name_bn", "father", "mother", "dob"],
  ssc_certificate: ["name_en", "father", "mother", "dob"],
  hsc_certificate: ["name_en", "father", "mother", "dob"],
  birth_certificate: ["name_en", "father", "mother", "dob"],
  registration_card: ["name_en", "father", "mother"],
  passport: ["name_en", "dob"],
};
// Fields some layouts print and others do not: compared only when the AI actually read a value, never flagged as missing.
const OPTIONAL = { registration_card: ["dob"], passport: ["father", "mother"] };
// What each check compares the NID against. "nid": NID correction (proof documents). "passport": passport application
// (the old passport, if the citizen has one; with the NID alone the check only reads it to fill the form).
const PROOF_TYPES = { nid: ["ssc_certificate", "hsc_certificate", "birth_certificate", "registration_card"], passport: ["passport"] };
export const DOC_TYPES = ["nid", "ssc_certificate", "hsc_certificate", "birth_certificate", "registration_card", "passport", "other"];
const CONF = { high: 0.95, medium: 0.7, low: 0.35 };
const VALID_CHARS = /^[\u0980-\u09FF\u200C\u200DA-Za-z0-9\s.,'’:()\/-]+$/;

export const EXTRACT_PROMPT = `You read photos of Bangladeshi identity documents so that a program can compare them. You only READ; you do not judge whether documents agree.
You get 1 to 3 photos, usually a National ID card (NID) and a proof document (SSC, HSC or equivalent exam certificate, an SSC/HSC board registration card, or a birth registration certificate), or a Bangladeshi passport. Text may be Bangla or English.
For each photo return the document type, the image quality, and these fields: name_en (holder's name in English letters), name_bn (holder's name in Bangla letters), father, mother, dob.
RULES
- Copy names EXACTLY as printed, in the script printed. Never translate or transliterate. Keep prefixes like MD., MST., মোঃ as printed.
- dob: write as YYYY-MM-DD.
- For every field give conf: "high" if every character is clearly legible, "medium" if legible but slightly unclear, "low" if you had to guess any character or digit.
- If a field is not printed on the document, or is hidden, cut off or unreadable, value = null. Never invent a value.
- quality: "good" (sharp, whole document visible), "fair" (readable with some blur, glare, tilt or shadow), "poor" (important text unreadable or cut off). List the problems in issues.
- NEVER output any ID, registration, roll, serial or certificate number, even partly. Only say whether one is printed (has_id_number).
- Passport: name_en = the given name(s) followed by the surname, as printed on the data page. father and mother only if printed on the same page, otherwise null.
- type: "ssc_certificate" / "hsc_certificate" for the exam certificate (or its transcript), "registration_card" for the board registration card.
- If a photo is not one of these documents, type = "other" and explain in notes_bn.
- label_bn: short Bangla name of the document, e.g. "জাতীয় পরিচয়পত্র", "এসএসসি সনদ", "এইচএসসি সনদ", "রেজিস্ট্রেশন কার্ড", "জন্ম নিবন্ধন সনদ", "পাসপোর্ট". notes_bn: simple Bangla, or null.
Return ONLY JSON:
{"documents":[{"index":number,"type":"nid|ssc_certificate|hsc_certificate|registration_card|birth_certificate|passport|other","label_bn":string,
 "quality":"good|fair|poor","issues":["blur"|"glare"|"cropped"|"dark"|"tilted"|"low_resolution"|"handwriting"|"not_a_document"],
 "has_id_number":boolean,
 "fields":{"name_en":{"value":string|null,"conf":"high|medium|low"},"name_bn":{...},"father":{...},"mother":{...},"dob":{...}},
 "notes_bn":string|null}]}`;

/** Step 1 (AI): read the photos. Returns {documents, model, ms}.
 *  Each photo is read in its own request, in parallel. When both documents were read in one request, the damaged-photo
 *  evaluation (12 December 2026) caught the model copying a value it could not read clearly from the OTHER document
 *  (an SSC birth year and an SSC name taken from the NID), which hides exactly the mismatch the check exists to find.
 *  Separate requests make each reading independent. */
export async function extract(images, { timeoutMs = 55000, perTryMs = 35000 } = {}) {
  const t0 = Date.now();
  const reads = await Promise.all(images.map(im => geminiJSON({ system: EXTRACT_PROMPT, temperature: 0, speed: "full", timeoutMs, perTryMs,
    parts: [{ text: "There is 1 photo, index 0." }, { inlineData: { mimeType: im.mime, data: im.data } }] })));
  const documents = reads.map(r => (scrubIds(r.json || {}).documents || [])[0] || {});
  const model = [...new Set(reads.map(r => r.model))].join("+");
  const usage = { input: 0, output: 0, by_model: {} };
  reads.forEach(r => { const u = r.usage || {}; usage.input += u.input || 0; usage.output += u.output || 0;
    const m = (usage.by_model[r.model] ||= { input: 0, output: 0 }); m.input += u.input || 0; m.output += u.output || 0; });
  return { documents: cleanDocs(documents), model, usage, ms: Date.now() - t0 };
}

// Roll and registration numbers are shorter than the 10+ digits scrubIds removes, so every free-text string from the
// model also loses any run of 5 or more digits (Latin or Bangla, also when split by spaces or hyphens).
const noNumbers = s => s.replace(/[0-9০-৯][0-9০-৯\s-]{3,}[0-9০-৯]/g, m => m.replace(/[^0-9০-৯]/g, "").length >= 5 ? "•••••" : m);

// Coerce whatever the model returned into the exact shape the rules expect.
export function cleanDocs(docs) {
  return (Array.isArray(docs) ? docs : []).slice(0, 3).map((d, i) => {
    const fields = {};
    for (const k of FIELDS) {
      const f = d?.fields?.[k];
      let value = f && typeof f === "object" ? f.value : f;
      value = value == null || String(value).trim() === "" || /^(null|n\/a|none|-)$/i.test(String(value).trim()) ? null : String(value).trim().slice(0, 80);
      let conf = ["high", "medium", "low"].includes(f?.conf) ? f.conf : (value ? "medium" : "low");
      // A name or date can only contain Bangla, Latin letters, digits and simple punctuation. Anything else
      // (the evaluation caught the model writing Ethiopic letters inside Bangla names) means a broken read.
      if (value && !VALID_CHARS.test(value)) conf = "low";
      if (value && k !== "dob" && /[0-9০-৯]/.test(value)) { value = null; conf = "low"; } // a name never contains digits: unreadable
      fields[k] = { value: k === "dob" && value ? (normDate(value) || value) : value, conf };
    }
    const type = DOC_TYPES.includes(d?.type) ? d.type : "other";
    return {
      index: i, type, label_bn: noNumbers(String(d?.label_bn || type)).slice(0, 40),
      quality: ["good", "fair", "poor"].includes(d?.quality) ? d.quality : "fair",
      issues: (Array.isArray(d?.issues) ? d.issues : []).map(x => noNumbers(String(x))).slice(0, 6),
      has_id_number: Boolean(d?.has_id_number), fields,
      // Roll and registration numbers are shorter than the 10+ digits scrubIds removes, so the free-text note
      // loses every run of 5 or more digits (Latin or Bangla) as well.
      notes_bn: d?.notes_bn ? noNumbers(String(d.notes_bn)).slice(0, 200) : null,
    };
  });
}

const ISSUE_BN = { blur: "ঝাপসা", glare: "আলো প্রতিফলিত", cropped: "অংশ কাটা", dark: "অন্ধকার", tilted: "বাঁকা", low_resolution: "রেজোলিউশন কম", handwriting: "হাতের লেখা", not_a_document: "ডকুমেন্ট নয়" };
const worse = (a, b) => (CONF[a] <= CONF[b] ? a : b);

/** Steps 2 and 3 (rules): compare and decide. Pure function, no network. */
export function decide(documents, mode = "nid") {
  if (mode !== "passport") mode = "nid";
  const reasons = [];
  const nid = documents.find(d => d.type === "nid");
  const proofs = documents.filter(d => PROOF_TYPES[mode].includes(d.type));
  for (const d of documents) {
    if (d.quality === "poor") reasons.push(`${d.label_bn}: ছবি পরিষ্কার নয়${d.issues.length ? ` (${d.issues.map(x => ISSUE_BN[x] || x).join(", ")})` : ""}`);
    if (d.type !== "nid" && !PROOF_TYPES[mode].includes(d.type)) reasons.push(mode === "passport"
      ? `ছবি ${d.index + 1}: NID বা পাসপোর্ট হিসেবে চেনা যায়নি`
      : `ছবি ${d.index + 1}: NID, SSC/HSC সনদ, রেজিস্ট্রেশন কার্ড বা জন্ম নিবন্ধন হিসেবে চেনা যায়নি`);
  }
  if (!nid) reasons.push("জাতীয় পরিচয়পত্র (NID) পাওয়া যায়নি");
  if (mode === "nid" && !proofs.length) reasons.push("প্রমাণপত্র (SSC/HSC সনদ, রেজিস্ট্রেশন কার্ড বা জন্ম নিবন্ধন) পাওয়া যায়নি");
  if (!nid || (mode === "nid" && !proofs.length)) return finish([], reasons, "blocked", documents, mode);
  if (mode === "passport" && !proofs.length) {
    // NID alone: nothing to compare, the reading only fills the passport form. Unsure readings still go to the citizen.
    for (const f of FIELDS) if (nid.fields[f].value && nid.fields[f].conf === "low") reasons.push(`${FIELD_BN[f]}: AI নিশ্চিতভাবে পড়তে পারেনি, নিজে মিলিয়ে নিন`);
    return finish([], reasons, reasons.length ? "human" : "ok", documents, mode);
  }

  const comparisons = [];
  for (const field of FIELDS) {
    const usable = proofs.filter(p => EXPECTED.nid.includes(field) && ((EXPECTED[p.type] || []).includes(field) || ((OPTIONAL[p.type] || []).includes(field) && p.fields[field].value)));
    if (!usable.length) continue;
    const a = nid.fields[field];
    const per = usable.map(p => {
      const b = p.fields[field];
      const r = field === "dob" ? compareDates(a.value, b.value) : compareNames(a.value, b.value);
      return { proof: p, value: b.value, conf: worse(a.conf, b.conf), ...r };
    });
    // Two proof documents that disagree with each other: we cannot tell which is right.
    const vals = [...new Set(per.filter(x => x.value).map(x => field === "dob" ? normDate(x.value) || x.value : x.value.toUpperCase()))];
    let c;
    if (per.length > 1 && vals.length > 1 && per.some(x => x.status === "mismatch")) {
      c = { field, status: "conflict", nid_value: a.value, proof_value: null, conf: "low", detail: "দুটি প্রমাণপত্রে আলাদা তথ্য" };
    } else {
      const best = per.find(x => x.status === "mismatch") || per[0];
      c = { field, status: best.status, nid_value: a.value, proof_value: best.value, proof_doc_index: best.proof.index, proof_label: best.proof.label_bn, conf: best.conf, detail: best.detail || null };
    }
    // Confidence gates: a low-confidence read can neither confirm nor flag a difference, and (rules v3) a difference is
    // only reported as a mismatch when both readings are high confidence; otherwise the citizen checks it.
    if ((c.status === "match" || c.status === "mismatch" || c.status === "variant") && c.conf === "low") {
      c.status = "uncertain"; c.detail = "AI অক্ষরগুলো নিশ্চিতভাবে পড়তে পারেনি";
    } else if (c.status === "mismatch" && c.conf === "medium") {
      c.status = "uncertain"; c.detail = "অমিল মনে হচ্ছে, কিন্তু AI নিশ্চিতভাবে পড়তে পারেনি; নিজের কাগজ দেখে মিলিয়ে নিন";
    }
    c.needs_check = false;
    c.field_bn = FIELD_BN[field];
    comparisons.push(c);
  }
  for (const c of comparisons) {
    if (c.status === "missing") reasons.push(`${c.field_bn}: একটি ডকুমেন্টে পড়া যায়নি`);
    if (c.status === "uncertain") reasons.push(`${c.field_bn}: ${c.detail || "নিশ্চিত নয়"}`);
    if (c.status === "conflict") reasons.push(`${c.field_bn}: প্রমাণপত্রগুলোর মধ্যেই অমিল, আগে সেটি ঠিক করতে হবে`);
  }
  const level = reasons.length ? "human" : comparisons.some(c => c.needs_check || c.status === "variant") ? "check" : "ok";
  return finish(comparisons, reasons, level, documents, mode);
}

function finish(comparisons, reasons, level, documents, mode = "nid") {
  const mismatches = comparisons.filter(c => c.status === "mismatch");
  const confs = documents.flatMap(d => FIELDS.map(k => d.fields[k]).filter(f => f.value).map(f => CONF[f.conf]));
  const overall = confs.length ? Math.round(100 * Math.min(...confs)) / 100 : 0;
  let rec;
  if (mode === "passport") {
    const hasOld = documents.some(d => d.type === "passport");
    rec = level === "blocked" ? "NID-এর একটি পরিষ্কার ছবি দিন; নবায়ন হলে পুরোনো পাসপোর্টের তথ্যের পাতার ছবিও দিতে পারেন।"
      : !hasOld ? (level === "ok" ? "NID থেকে নাম, জন্ম তারিখ ও পিতা-মাতার নাম পড়ে পাসপোর্ট ফর্ম গাইডে বসানো হয়েছে। পোর্টালে দেওয়ার আগে নিজে মিলিয়ে নিন।"
        : "NID-এর কিছু তথ্য নিশ্চিতভাবে পড়া যায়নি। ফর্ম গাইডে বসানো তথ্য নিজের কার্ড দেখে মিলিয়ে নিন।")
      : level === "human" ? "পুরোনো পাসপোর্ট আর NID-এর সব তথ্য নিশ্চিতভাবে পড়া যায়নি, তাই অমিলের সিদ্ধান্ত দিচ্ছি না। চিহ্নিত ঘরগুলো নিজের কাগজ দেখে মিলিয়ে নিন।"
      : mismatches.length ? `পুরোনো পাসপোর্ট আর NID-এ ${mismatches.map(m => m.field_bn).join(", ")} আলাদা। নতুন আবেদন NID অনুযায়ী পূরণ করতে হয়; NID-এর তথ্যই ভুল হলে পাসপোর্টেও সেটাই যাবে, তাই আগে NID ঠিক করার কথা ভাবুন।`
      : "পুরোনো পাসপোর্ট আর NID-এর তথ্য মিলেছে। আবেদন NID অনুযায়ী পূরণ করুন।";
  } else if (level === "blocked") rec = "একটি NID আর একটি প্রমাণপত্রের (SSC/HSC সনদ, রেজিস্ট্রেশন কার্ড বা জন্ম নিবন্ধন) পরিষ্কার ছবি দিন।";
  else if (level === "human") rec = mismatches.length
    ? "কিছু অমিল পাওয়া গেছে, কিন্তু সব তথ্য নিশ্চিতভাবে পড়া যায়নি। খসড়া স্বয়ংক্রিয়ভাবে পূরণ করা হয়নি: চিহ্নিত ঘরগুলো নিজের কাগজ দেখে মিলিয়ে নিন, অথবা পরিষ্কার ছবি দিয়ে আবার চেষ্টা করুন।"
    : "সব তথ্য নিশ্চিতভাবে পড়া যায়নি, তাই কোনো সিদ্ধান্ত দিচ্ছি না। পরিষ্কার, সোজা করে তোলা ছবি দিয়ে আবার চেষ্টা করুন বা নিজে মিলিয়ে নিন।";
  else if (mismatches.length) rec = `প্রমাণপত্র অনুযায়ী NID-তে ${mismatches.map(m => m.field_bn).join(", ")} সংশোধনের আবেদন করা যায়। জমা দেওয়ার আগে খসড়ার প্রতিটি ঘর নিজে যাচাই করুন।`;
  else rec = "NID আর প্রমাণপত্রের তথ্য মিলে গেছে; এই তথ্যগুলো সংশোধনের দরকার নেই।";
  return {
    documents: documents.map(d => ({ ...d, fields: Object.fromEntries(Object.entries(d.fields).map(([k, f]) => [k, { ...f, score: CONF[f.conf] }])) })),
    comparisons, mismatches,
    review: { required: level === "human" || level === "blocked", level, reasons_bn: [...new Set(reasons)] },
    confidence: overall,
    mode,
    nid_field_to_correct: mode === "nid" ? (mismatches.find(m => m.field === "dob") ? "dob" : mismatches.find(m => m.field.startsWith("name")) ? "name" : null) : null,
    recommendation_bn: rec,
  };
}

/** Full pipeline: read with AI, then compare and decide with rules. */
export async function checkDocuments(images, opts = {}) {
  const { documents, model, usage, ms } = await extract(images, opts);
  return { ...decide(documents, opts.mode), model, usage, ms };
}
