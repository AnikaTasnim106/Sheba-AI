// The three MCP tools as plain functions, so they can be tested without a client.
// They reuse the web app's own code (lib/kb.js, lib/doccheck.js, lib/names.js): one knowledge base,
// one set of comparison rules, three places (web app, evaluation, MCP).
//
// Nothing here calls an AI model, opens a network connection, reads a photo or writes a file.
import { VERIFIED, SRC, KB, FEES, FEES_USD, TAX, SVC, retrieve, taxStatus, todayDhaka } from "../lib/kb.js";
import { cleanDocs, decide } from "../lib/doccheck.js";
import { scrubIds } from "../lib/gemini.js";

export const SERVICES = Object.keys(SVC); // nid_correction, nid_lost, passport, passport_lost, income_tax

const NOTE = "Answer only from these passages. Cite the source link for every fact, and prefer sources with type \"official\". " +
  "If the passages do not answer the question, say so and point to the official portal instead of guessing.";

function source(id) {
  const s = SRC[id] || {};
  return { id, title: s.t, url: s.u, type: s.type, verified_on: s.v };
}
const passage = p => ({ id: p.id, service: p.svc, applies_to: p.scope, text: p.t, source: source(p.src) });

/** Tool 1: BM25 search over the verified knowledge base (same retrieval the web app uses). */
export function searchSources({ question, service, location, limit = 5 }) {
  const hits = retrieve(String(question).slice(0, 500), service || null, location || null, Math.min(Math.max(limit, 1), 8));
  return {
    knowledge_base_verified_on: VERIFIED,
    results: hits.map(h => ({ ...passage(h.c), score: Math.round(h.s * 100) / 100 })),
    note: hits.length ? NOTE : "No passage matched. Sheba AI covers NID correction, lost NID, e-passport, lost passport and individual income tax (TIN and the 2026-27 return) only. Point the user to the official portal.",
  };
}

/** Tool 2: every verified fact for one service, with its official portal and (for passports) the fee table. */
export function getServiceGuide({ service, location = "bd" }) {
  const svc = SVC[service];
  const facts = KB.filter(p => p.svc === service && (p.scope === "all" || p.scope === location)).map(passage);
  const out = {
    service, name_bn: svc.name, location,
    official_portal: svc.portal,
    knowledge_base_verified_on: VERIFIED,
    facts,
    note: NOTE,
  };
  if (service === "passport") {
    out.fees = location === "abroad"
      ? { currency: "USD", applies_to: "applications through a Bangladesh mission abroad", table: FEES_USD, source: source("ep_fees") }
      : { currency: "BDT", applies_to: "applications inside Bangladesh, 15% VAT included", table: FEES, source: source("ep_fees") };
  }
  if (service === "income_tax") {
    const today = todayDhaka(), st = taxStatus(today);
    out.income_tax = {
      tax_year: "2026-27", income_year: "1 July 2025 to 30 June 2026", figures_valid_until: TAX.valid_until,
      tax_free_limit_bdt: TAX.threshold, slabs_after_limit: TAX.slabs.map(([band, pct]) => ({ next_bdt: band, percent: pct })),
      minimum_tax_bdt: { general: TAX.min_tax, first_time_taxpayer: TAX.min_tax_first },
      filing_windows: TAX.windows, today, today_status: st.state === "open"
        ? { window: st.win, last_day_without_additional_tax: st.freeEnd, days_left: st.daysToFreeEnd }
        : { note: "Outside the 2026-27 year covered here: do not quote amounts or dates; point to the NBR e-Return portal." },
      sources: [source("nbr_faq"), source("ds_fin26"), source("pwc_fa26"), source("bdadv")],
      caveat: "Windows come from NBR's e-Return FAQ (official). Limits, slabs and minimum tax come from Finance Act 2026 reporting, not an NBR page: say so.",
    };
  }
  return out;
}

/** Tool 3: compare NID text against an SSC/HSC certificate, board registration card or birth certificate with the app's deterministic rules. */
export function compareDocuments({ nid, proof }) {
  // Values typed or confirmed by a person count as "high" confidence; a caller that read a photo itself
  // should pass its own confidence so unsure reads are not treated as facts.
  const toDoc = (type, fields) => ({
    type, quality: "good", label_bn: { nid: "জাতীয় পরিচয়পত্র", ssc_certificate: "SSC সনদ", hsc_certificate: "HSC সনদ", registration_card: "রেজিস্ট্রেশন কার্ড" }[type] || "জন্ম নিবন্ধন",
    fields: Object.fromEntries(Object.entries(fields || {}).map(([k, v]) =>
      [k, typeof v === "object" && v ? { value: v.value, conf: v.confidence || "high" } : { value: v, conf: "high" }])),
  });
  const { fields: proofFields, type } = proof || {};
  const result = decide(cleanDocs([toDoc("nid", nid), toDoc(type, proofFields)]));
  return scrubIds({
    review_level: result.review.level, // ok | check | human | blocked
    review_required: result.review.required,
    reasons_bn: result.review.reasons_bn,
    comparisons: result.comparisons.map(c => ({
      field: c.field, field_bn: c.field_bn, status: c.status, // match | variant | mismatch | uncertain | missing | conflict
      nid_value: c.nid_value, proof_value: c.proof_value, confidence: c.conf, detail: c.detail || null,
    })),
    mismatched_fields: result.mismatches.map(m => m.field),
    nid_field_to_correct: result.nid_field_to_correct,
    recommendation_bn: result.recommendation_bn,
    apply_at: SVC.nid_correction.portal,
    note: "Rule-based comparison of the text provided, not an official decision. Ask the citizen to confirm every flagged field against their own papers before they apply.",
  });
}
