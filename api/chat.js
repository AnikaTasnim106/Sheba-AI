// POST /api/chat  {mode:"understand", text, state}      -> {f}  (slots the frontend merges)
// POST /api/chat  {mode:"answer", text, state, history} -> {reply, used, hits}
// GET  /api/chat                                        -> {ok, ai}
import { geminiJSON, hasKey, scrubIds, limited } from "../lib/gemini.js";
import { SRC, FEES, FEES_USD, SVC, TAX, retrieve, taxStatus, taxEstimate, todayDhaka } from "../lib/kb.js";

const UNDERSTAND = `You read one message a citizen wrote to Sheba AI, a guide for Bangladesh government services. The message may be Bangla, Banglish (Bangla in Latin letters) or English, often informal or misspelled.
Use the conversation state for context (e.g. a short reply like "dhaka" answers the earlier location question).
Supported services:
- nid_correction: fixing wrong information on a National ID (name, date of birth, address...)
- nid_lost: a lost or damaged National ID card
- passport: new e-passport or renewal
- passport_lost: a lost, stolen or damaged passport
- income_tax: individual income tax: getting a TIN (e-TIN), the income tax return (e-Return), the return deadline, how much tax to pay, the tax-free limit
- edu_correction: fixing a wrong name or date of birth on an SSC/HSC certificate, mark sheet or board registration card (at the education board)
Anything else government-related (trade license, land, birth registration, VAT...) is "unsupported"; small talk or unclear is "unknown".
Return ONLY this JSON (null when not stated, never guess):
{"service":"nid_correction|nid_lost|passport|passport_lost|income_tax|edu_correction|unsupported|unknown",
 "unsupported_name_bn":string|null,
 "location":"bd|abroad"|null,
 "country_bn":string|null,
 "nid_field":"dob|name|address"|null,
 "passport_kind":"new|renew"|null,
 "first_time_lost":true|false|null,
 "has_tin":true|false|null, "first_time_taxpayer":true|false|null,
 "income_amount_bdt":number|null, "income_period":"monthly|annual"|null,
 "income_basis":"gross|taxable"|null, "tax_group":"general|women_senior|disabled|fighter"|null,
 "tax_rebate_bdt":number|null, "tax_paid_bdt":number|null,
 "pages":48|64|null, "validity":5|10|null, "delivery":"regular|express|super"|null,
 "broker":boolean, "broker_amount_bdt":number|null,
 "mentions_secret":boolean}
broker = someone (dalal, middleman, office staff, agent) asks for money beyond the official fee. mentions_secret = the message mentions an OTP, password or PIN. first_time_lost = for a lost, stolen or damaged passport, whether this is the first time (true) or it happened before (false); a short "yes"/"no" can answer the last question. has_tin = whether they already own a TIN. first_time_taxpayer = whether this is their first-ever income tax return; never infer this from TIN status. income_amount_bdt = the stated income amount in taka before normalization; set income_period=monthly when the amount is monthly, otherwise annual. The server multiplies monthly values by 12. income_basis=gross for gross salary/total income before exemptions; taxable only when they explicitly say the amount is taxable income. tax_group must be based on an explicitly stated applicable category; general only if they explicitly say none apply. tax_rebate_bdt is the actual tax-rebate amount, not investment amount. tax_paid_bdt is TDS plus advance tax already paid. Do not infer missing values.`;

const ANSWER = `You are Sheba AI, a guide for Bangladesh government services.
Rules:
- Answer ONLY from the numbered SOURCES and the FACTS block. Prefer official government sources over news reports when they differ. If they don't answer the question, say plainly that you are not sure and point to the official portal. Never guess fees, dates, offices or requirements.
- Never ask for passwords, OTPs or ID numbers. Never repeat an ID number.
- For income-tax amounts, use only the computed FACTS exactly. Never calculate, infer missing values, or call a rough estimate the final payable tax. If FACTS says the income is gross or adjustment/category data is missing, do not provide a payable estimate.
- Reply in the user's language: Bangla script if they wrote Bangla or Banglish, English if they wrote English. Simple words, short sentences, at most 120 words, no headings, no markdown.
- Answer the user's actual question first, then give one short next step.
- Don't paste URLs or list sources; the app shows them.
Return ONLY JSON: {"reply": string, "used": [source numbers you relied on]}`;

function send(res, code, obj) { res.statusCode = code; res.setHeader("content-type", "application/json; charset=utf-8"); res.end(JSON.stringify(obj)); }

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = ""; for await (const c of req) raw += c; return raw ? JSON.parse(raw) : {};
}

function stateLine(s = {}) {
  return JSON.stringify({ service: s.svc || null, location: s.loc || null, country: s.country || null, nid_field: s.field || null,
    pages: s.pages || null, validity: s.validity || null, delivery: s.delivery || null, kind: s.kind || null, first_time_lost: typeof s.lostFirst === "boolean" ? s.lostFirst : null,
    has_tin: typeof s.hasTin === "boolean" ? s.hasTin : null, first_time_taxpayer: typeof s.firstTaxReturn === "boolean" ? s.firstTaxReturn : null,
    annual_income_bdt: Number.isFinite(s.income) ? s.income : null, income_basis: s.incomeBasis || null, tax_group: s.taxCat || null,
    tax_rebate_bdt: Number.isFinite(s.taxRebate) ? s.taxRebate : null, tax_paid_bdt: Number.isFinite(s.taxPaid) ? s.taxPaid : null,
    tax_rebate_unknown: s.taxRebateUnknown === true, tax_paid_unknown: s.taxPaidUnknown === true });
}

// Deterministic income-tax facts: today's filing window, the last extra-tax-free day, and (if the person gave an income) the estimate.
// The model only phrases these; it never works out dates or amounts itself.
function taxFacts(state) {
  const iso = todayDhaka(), st = taxStatus(iso);
  if (st.state !== "open") return " Income tax figures here cover tax year 2026-27 only and no longer apply or have not started: tell the user to check the NBR e-Return portal for the current year and give no amounts or dates.";
  const w = st.win;
  let f = ` Today (${iso}, Bangladesh time) the return window is ${w.from} to ${w.to}: ` +
    (w.kind === "rebate" ? `5% rebate on net tax, up to BDT ${TAX.windows[0].cap}.` : w.kind === "none" ? "no rebate and no additional tax." : `additional tax of ${w.pct}% of net tax, minimum BDT ${w.min}.`);
  f += ` Last day without additional tax: ${st.freeEnd} (${st.daysToFreeEnd >= 0 ? st.daysToFreeEnd + " days from today" : "already passed"}). Returns for 2026-27 can be filed until ${TAX.valid_until}.`;
  f += ` Tax-free limit: BDT ${TAX.threshold.general} general, ${TAX.threshold.women_senior} women and age 65+, ${TAX.threshold.disabled} disability or third gender, ${TAX.threshold.fighter} war-wounded freedom fighters. Minimum tax BDT ${TAX.min_tax} when income is above the limit (BDT ${TAX.min_tax_first} for a first-time taxpayer). No separate fee for e-TIN or for filing is stated in the sources; only the tax itself is paid.`;
  if (Number.isFinite(state.income) && state.incomeBasis === "taxable" && typeof state.firstTaxReturn === "boolean" && TAX.threshold[state.taxCat] && Number.isFinite(state.taxRebate) && Number.isFinite(state.taxPaid) && state.taxRebateUnknown !== true && state.taxPaidUnknown !== true) {
    const estimate = taxEstimate(state.income,state.taxCat,state.firstTaxReturn,state.taxRebate,state.taxPaid,w);
    f += ` User-provided taxable income BDT ${state.income}; first-ever return: ${state.firstTaxReturn}; base slab tax BDT ${estimate.baseTax}; filing rebate BDT ${estimate.filingRebate}; user-entered tax rebate BDT ${estimate.personalRebate}; additional tax BDT ${estimate.additionalTax}; tax already paid BDT ${estimate.taxPaid}; estimated remaining amount BDT ${estimate.payable}. This is a rough estimate only; do not call it final tax payable.`;
  } else if (state.taxRebateUnknown === true || state.taxPaidUnknown === true) {
    f += " The user does not know one or more tax adjustment amounts. Do not assume zero and do not provide a remaining-payable estimate; direct them to their e-Return tax computation or documents.";
  } else if (Number.isFinite(state.income) && state.incomeBasis === "gross") {
    f += ` User provided gross income BDT ${state.income}; do not calculate tax from gross income. Ask for the taxable-income figure from their tax computation or e-Return.`;
  }
  return f;
}

export default async function handler(req, res) {
  if (req.method === "GET") return send(res, 200, { ok: true, ai: hasKey() });
  if (req.method !== "POST") return send(res, 405, { error: "method_not_allowed" });
  if (limited(req)) return send(res, 429, { error: "rate_limited" });
  let body; try { body = await readBody(req); } catch { return send(res, 400, { error: "bad_json" }); }
  const text = String(body.text || "").slice(0, 600);
  const state = body.state || {};
  if (!text) return send(res, 400, { error: "empty" });

  try {
    if (body.mode === "understand") {
      const { json, model } = await geminiJSON({
        system: UNDERSTAND,
        parts: [{ text: `Conversation state: ${stateLine(state)}\nLast question Sheba AI asked: ${body.lastQuestion || "none"}\nMessage: ${text}` }],
        temperature: 0, speed: "fast", timeoutMs: 9000, perTryMs: 6000,
      });
      const j = json || {};
      const f = {};
      if (["nid_correction", "nid_lost", "passport", "passport_lost", "income_tax", "edu_correction"].includes(j.service)) f.svc = j.service;
      if (j.service === "unsupported") f.soon = j.unsupported_name_bn || "এই সেবা";
      if (j.location === "bd" || j.location === "abroad") f.loc = j.location;
      if (j.country_bn && j.location === "abroad") f.country = String(j.country_bn).slice(0, 40);
      if (["dob", "name", "address"].includes(j.nid_field)) f.field = j.nid_field;
      if ([48, 64].includes(j.pages)) f.pages = j.pages;
      if ([5, 10].includes(j.validity)) f.validity = j.validity;
      if (["regular", "express", "super"].includes(j.delivery)) f.delivery = j.delivery;
      if (["new", "renew"].includes(j.passport_kind)) f.kind = j.passport_kind;
      if (typeof j.first_time_lost === "boolean") f.lostFirst = j.first_time_lost;
      if (typeof j.has_tin === "boolean") f.hasTin = j.has_tin;
      if (typeof j.first_time_taxpayer === "boolean") f.firstTaxReturn = j.first_time_taxpayer;
      if (Number.isFinite(j.income_amount_bdt) && j.income_amount_bdt >= 1000 && j.income_amount_bdt <= 1e10) f.income = Math.round(j.income_period === "monthly" ? j.income_amount_bdt * 12 : j.income_amount_bdt);
      if (["gross", "taxable"].includes(j.income_basis)) f.incomeBasis = j.income_basis;
      if (["general", "women_senior", "disabled", "fighter"].includes(j.tax_group)) f.taxCat = j.tax_group;
      if (Number.isFinite(j.tax_rebate_bdt) && j.tax_rebate_bdt >= 0 && j.tax_rebate_bdt <= 1e9) f.taxRebate = Math.round(j.tax_rebate_bdt);
      if (Number.isFinite(j.tax_paid_bdt) && j.tax_paid_bdt >= 0 && j.tax_paid_bdt <= 1e9) f.taxPaid = Math.round(j.tax_paid_bdt);
      if (j.broker) f.broker = Number.isFinite(j.broker_amount_bdt) && j.broker_amount_bdt >= 50 ? Math.round(j.broker_amount_bdt) : true;
      if (j.mentions_secret) f.secret = true;
      return send(res, 200, { f, model });
    }

    if (body.mode === "answer") {
      const svc = SVC[state.svc] ? state.svc : null;
      const history = (Array.isArray(body.history) ? body.history : []).slice(-6).join(" ");
      const hits = retrieve(`${history} ${text}`, svc, state.loc, 5);
      const sources = hits.map((h, i) => `[${i + 1}] ${h.c.t} (${SRC[h.c.src].type === "official" ? "official government source" : "news report"}: ${SRC[h.c.src].t})`).join("\n");
      let facts = `Service: ${svc ? SVC[svc].name : "unknown"}. Official portal: ${svc ? SVC[svc].portalName : "-"}. User location: ${state.loc === "abroad" ? (state.country || "abroad") : state.loc === "bd" ? "Bangladesh" : "unknown"}.`;
      if (svc === "passport" && state.loc !== "abroad" && state.pages && state.validity && state.delivery)
        facts += ` Official fee for the user's choice (${state.pages} pages, ${state.validity} years, ${state.delivery}): BDT ${FEES[state.pages][state.validity][state.delivery]} including VAT.`;
      if (svc === "passport" && state.loc === "abroad" && state.pages && state.validity && ["regular", "express"].includes(state.delivery))
        facts += ` Official mission fee for the user's choice (${state.pages} pages, ${state.validity} years, ${state.delivery}): USD ${FEES_USD.general[state.pages][state.validity][state.delivery]} for general applicants, USD ${FEES_USD.labour_student[state.pages][state.validity][state.delivery]} for workers and students.`;
      if (svc === "income_tax") facts += taxFacts(state);
      const { json, model } = await geminiJSON({ system: ANSWER, parts: [{ text: `FACTS: ${facts}\nSOURCES:\n${sources}\n\n${history ? `Earlier messages from the user (for context): ${history}\n` : ""}User: ${text}` }], temperature: 0.2, speed: "fast", timeoutMs: 15000, perTryMs: 9000 });
      const used = (Array.isArray(json.used) ? json.used : []).map(n => hits[n - 1]).filter(Boolean).map(h => h.c.src);
      return send(res, 200, {
        reply: scrubIds(String(json.reply || "")).slice(0, 1500),
        used: [...new Set(used)],
        hits: hits.map(h => ({ id: h.c.id, t: h.c.t, src: h.c.src, s: Number(h.s.toFixed(2)) })),
        model,
      });
    }
    return send(res, 400, { error: "unknown_mode" });
  } catch (e) {
    return send(res, e.code === "no_key" ? 503 : 502, { error: e.code || "ai_failed", detail: String(e.message).slice(0, 200) });
  }
}
