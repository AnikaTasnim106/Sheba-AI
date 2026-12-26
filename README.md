# Sheba AI

A Bangla-first AI assistant that takes a citizen through a Bangladesh NID correction from the first question to a reviewed application draft. Answers cite verified sources: official government pages where they exist, clearly labelled news reports otherwise. The assistant says when it is not sure.

Team **Inverse** · International AI Builders Congress 2026 · CivicSphere AI → Citizen First
Live demo: https://sheba-ai-three.vercel.app

## The NID correction journey

| Step | What happens | Who does it |
| --- | --- | --- |
| 1. Question | The citizen writes in Bangla, Banglish or English ("NID te jonmo tarikh vul"), or presses 🎤 and says it in Bangla. The message is turned into structured slots: service, wrong field, location. | Keyword rules first, Gemini Flash-Lite when the rules are unsure |
| 2. Checklist | Steps, documents, official fee route, time and a draft, each step linked to the exact source it comes from (✓ = official government page), with verification dates. | BM25 retrieval over the knowledge base + grounded answer (Gemini Flash-Lite) |
| 3. Upload | Photos of the NID and a proof document (SSC or HSC certificate, board registration card, or birth registration), after ticking a short consent notice. | Citizen |
| 4. Mismatch and uncertainty | Gemini reads every field of each photo in a separate request, and rates its own confidence and the photo quality. A read containing impossible characters is treated as low confidence. Rules compare NID and SSC field by field. Low-confidence or unreadable fields, photos the model rates poor, and conflicting documents go to **human review** instead of a guess. The model often rates damaged photos "good" and its misreads "high", so this gate alone is not enough (see EVALUATION.md); the citizen confirmation in step 5 is the second gate. | Gemini Flash or Flash-Lite (reading only) + deterministic rules (`lib/names.js`, `lib/doccheck.js`) |
| 5. Reviewed draft | The citizen confirms or corrects every flagged field. The draft stays locked until they do. They then submit it themselves on services.nidw.gov.bd. | Citizen |

The AI never decides on its own that a field is wrong: it reads, rules compare, and the citizen confirms. A misreading can still make the rules flag a field that is right, which is why every flagged field is shown to the citizen with both values before the draft is final.

**Portal form guide.** For e-passport and NID correction, the case file lists the official online form's sections in the order the portal asks for them. What Sheba AI already knows (the service options chosen in chat, names and dates read from documents) is filled in; the rest is asked one question at a time, with "don't know, later" always allowed. Each value has a copy button for pasting into the portal. NID and passport numbers are never asked for: those rows say "type this on the portal yourself". The guide also lists the scanned copies to have ready. Values stay in page memory only and are never sent to the server or the AI.

**My documents (optional).** Next to each scan on that list, the citizen can keep the file in their own browser (IndexedDB), to have everything in one place when the portal asks for uploads. Files never leave the device; one button deletes them all. The app warns not to use this on a shared computer.

**Passport: fill the form from the NID, and check the old passport.** In the passport case file, "NID-এর ছবি থেকে পূরণ করুন" reads the NID photo (same pipeline, `mode: "passport"`) and fills name, date of birth and parents' names into the form guide, marked "from document, check it". For a renewal, a photo of the old passport's data page can be added: the same rules compare it with the NID (name and date of birth; parents' names only if the page prints them) and say that the new application must follow the NID.

**SSC/HSC certificate correction (education board).** A sixth service for a wrong name or date of birth on an SSC/HSC certificate or registration card: steps, papers and the official route. Only what sources state is shown: the Dhaka Education Board's page (application through the school or college), and a news guide for the papers. No fee amount is given because no verified source states one, and other boards are pointed to their own websites.

**Tax deadline reminder.** For income tax, one button adds the next filing deadline (with reminders 3 days and 1 day before) to the phone's calendar as an .ics file, or opens it in Google Calendar. The event holds only the date and the e-Return link.

The case file can be printed or saved as PDF to take to the office, or sent on WhatsApp, for example by a worker abroad to family at home. Values read from documents are only included after the citizen has confirmed them.

## Evidence

| Claim | Where it is proven |
| --- | --- |
| Extraction and mismatch accuracy, false positives and false negatives | [EVALUATION.md](EVALUATION.md): 40 synthetic NID + SSC pairs with known mismatches and three photo-quality tiers, run through the live production endpoint. Latest run (12 Dec 2026; the reading prompt has since learned three more document types, HSC certificate, registration card and passport, and the NID/SSC numbers are to be re-run on it): 96.7% of fields read exactly right, 28 of 28 real mismatches found, none missed, 1 false alarm. The same 40 pairs as damaged photos: none missed (25 flagged, 3 sent to the citizen to check), 3 false alarms. Earlier runs exposed two failure modes (foreign letters inside Bangla names; copying a value from the other document). Both were addressed and re-measured: missed mismatches went to 0, while false alarms on damaged photos rose (see EVALUATION.md). Raw outputs are in `eval/results/`. |
| Behaviour on damaged photos (blur, glare, tilt, dim room, heavy compression) | [EVALUATION.md](EVALUATION.md), damaged-photo run: the same 40 pairs, results per kind of damage, what went wrong and the fix (each photo now read in its own request) |
| Comparison rules (spelling, MD./MOHAMMAD, Bangla vs English script, date formats; HSC certificate and registration card as proof; passport mode) | `node eval/test-compare.mjs` (42 tests) |
| Income tax estimate, filing window by date, extra tax (hand-computed expected values) | `node eval/test-tax.mjs` (28 checks) |
| Sheba AI never stores or logs photos, and never returns ID or roll numbers (Google's own handling is described in PRIVACY.md) | [PRIVACY.md](PRIVACY.md) and `node scripts/privacy-check.mjs` (20 checks, including a runtime test of the real handler) |
| Facts come from verified sources and are re-checked | `kb/knowledge-base.json` (source type and verification date per source) and `node scripts/check-sources.mjs`, run every Monday by GitHub Actions. Some Bangladeshi government sites (epassport.gov.bd, nidw.gov.bd) block foreign servers; the report lists them as "blocked" and they are checked by running the same script from Bangladesh. A changed official page or a missing key fact fails the run; a changed news page is listed for review. |
| Other assistants can reuse the verified sources and rules | `mcp/`: an MCP server with 3 read-only tools, tested end to end over the protocol by `cd mcp && node test.mjs` (25 checks) |

All checks except the live evaluation run on every push (`.github/workflows/checks.yml`) and need no API key.

## Knowledge base

48 passages from 27 sources; 10 are official government pages (e-passport portal fees and instructions, NID Wing portal and fee calculator, NID Wing duplicate card page, the Dubai consulate, the Bangladesh High Commission London's e-passport form guide, the Dhaka Education Board's correction page, and two NBR documents for income tax: the e-Return FAQ and a press release on expatriate taxpayers), and 25 of the 48 passages cite one of them. News reports are kept only where no official page states the fact (for example the 45-day settlement directive), and are labelled as news in the app.

`kb/knowledge-base.json` is the single source of truth. After editing it:

```
node scripts/sync-kb.mjs                 # validates it and copies it into lib/kb.js and public/index.html
node scripts/check-sources.mjs --update  # records the new baseline for change detection
```

## Use it from another AI assistant (MCP)

The same knowledge base and comparison rules are available as an MCP server, so an assistant at a digital service centre, a consulate help desk or a developer's own tool can answer from Sheba AI's verified sources instead of guessing. It runs locally next to that assistant (stdio) and takes text, not photos: it answers questions and compares the details a citizen types; photo checks stay in the web app.

| Tool | Input | Returns |
| --- | --- | --- |
| `search_sources` | a question in Bangla, Banglish or English; optional service and location | matching passages, each with source link, official or news, verification date |
| `get_service_guide` | `nid_correction`, `nid_lost`, `passport` or `passport_lost`; `bd` or `abroad` | every verified fact for that service, the official portal, and the official fee table for passports |
| `compare_documents` | NID details and SSC/HSC certificate, board registration card or birth certificate details, as text | each field as match, variant, mismatch, uncertain, missing or conflict, a review level, and what to correct |

All three are read-only and need no API key. Run `cd mcp && npm ci` once before starting it. Setup is in [mcp/README.md](mcp/README.md).

## Deploy (free)

1. Get a Gemini API key at https://aistudio.google.com/apikey. **Never put the key in the code or in GitHub.**
2. Import this repo in Vercel (https://vercel.com/new), Framework Preset *Other*, no build settings.
3. Add the environment variable `GEMINI_API_KEY`. Optional: `GEMINI_MODEL` (document reading) and `GEMINI_FAST_MODEL` (chat).
4. Deploy. The pill at the top should say "লাইভ AI · যাচাই করা সূত্র".

The server tries several Gemini models in order and remembers the first that answers, so it keeps working if one model is not available on your plan.

**Run locally:** `GEMINI_API_KEY=your-key node dev/server.mjs`, then open http://localhost:3000 (Node 20+, no install needed).

## Layout

| Path | What |
| --- | --- |
| `public/index.html` | The app: chat, Bangla voice input, case file (print, WhatsApp), NID journey, document review, offline fallback |
| `public/samples/` | Two labelled **sample** documents (fictional person) to try the document check |
| `api/chat.js` | `understand` (slot extraction) and `answer` (retrieval + grounded answer) |
| `api/vision.js` | Document check endpoint |
| `lib/doccheck.js` | Read (Gemini) → compare (rules) → decide (confidence and review rules); used by the app and the evaluation |
| `lib/names.js` | Deterministic name and date comparison, including Bangla vs English script |
| `lib/kb.js` | Knowledge base (generated block), fee tables, BM25 retrieval |
| `lib/gemini.js` | Gemini REST client: model fallback, JSON parsing, ID scrubbing, rate limit |
| `kb/` | Knowledge base source of truth, source baselines and check report |
| `prompts/` | The production prompts |
| `eval/` | Synthetic dataset, generator, evaluation runner and scorer, rule tests; `dataset-degraded/` and `degrade-lib.js` for the damaged-photo run |
| `scripts/` | `sync-kb`, `check-sources`, `privacy-check` |
| `mcp/` | MCP server (stdio) exposing the knowledge base and comparison rules as 3 read-only tools, with its end-to-end test |
| `BUSINESS_MODEL.md` | Who pays and why, first-year numbers with sources, and what is not proven yet |

## Limits

- The demo runs on the Gemini free tier, so **only synthetic sample documents** may be uploaded. A paid, billing-linked project is a launch requirement (see PRIVACY.md).
- The evaluation uses rendered synthetic documents, not phone photos of real cards. Its numbers are an upper bound.
- Services covered: NID correction (full journey), lost NID, e-passport (new or renewal, in Bangladesh or abroad), lost passport, individual income tax (e-TIN, e-Return, deadline, estimated tax). NRB guidance is general; mission-specific steps are not yet verified.
- Income tax covers tax year 2026-27 only (income year 1 July 2025 to 30 June 2026). The filing windows come from NBR's own e-Return FAQ. The tax-free limits, slabs and minimum tax come from Finance Act 2026 reporting (Daily Star, PwC, BD Advocacy), not from an NBR page, and are labelled as news in the app. The tax amount is an estimate on the taxable income the citizen states. Salary exemptions and investment-rebate eligibility are not calculated; a rebate and tax already paid (TDS, advance tax) are taken as the amounts the citizen enters, and an unknown amount stops the estimate. The e-Return system gives the final figure. The deadline and the day count are computed from today's date in Bangladesh; after 30 June 2027 the app stops quoting these figures until `income_tax_2026_27` in `kb/knowledge-base.json` is reviewed for the next year (do this every July).
- Sheba AI does not call the NBR portal live. Dates and rates are a verified snapshot, and the weekly source check flags when an NBR page changes.
- Sheba AI is for Bangladeshi citizens, at home or abroad. It assumes the NID or passport asked about is Bangladeshi and does not ask for nationality.
- Lost passport: the assistant asks whether it is the first time, because the fee depends on it. For a repeat loss no verified source states the fee, so it says so and points to the official portal instead of guessing.
- Voice input works only in browsers with built-in speech recognition (Chrome, Edge). Its accuracy has not been measured; the recognised text is shown as the citizen's message, so a mis-heard word can be corrected in the next message.
- Willingness to pay is untested: the prices in BUSINESS_MODEL.md are assumptions until they are tested in the free trial described there.
- The MCP server is local (stdio) and text-only; a hosted version would need authentication and rate limits first.
- Rules and fees change. The app always tells users to confirm on the official portal.



..
