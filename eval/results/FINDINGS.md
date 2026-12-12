## Latest run: 12 December 2026, rules v3

- **Date and endpoint.** 12 December 2026, 17:49–18:10 UTC, against the production endpoint `https://sheba-ai-three.vercel.app/api/vision`, after commit `89e2c20` was deployed. That code reads each photo in its own request and uses rules v3: a difference counts as a mismatch only when both readings are high confidence, otherwise the field goes to the citizen to check. Clean set first, then the damaged set, sent one pair at a time from a browser; the Gemini key stays in Vercel's environment.
- **What was saved.** The server's full answer per pair, now including the token counts of each check: `run-2026-12-12-v3-live.jsonl` and `degraded-2026-12-12-v3-live.jsonl`. The damaged images the browser made are byte-identical to the ones already in `eval/dataset-degraded/`.
- **Model.** 77 of 80 pairs were read only by `gemini-3.5-flash-lite`; in the other 3, one photo was read by `gemini-3.6-flash`. No request failed in the end (8 needed a retry after an HTTP 502).

| Measure | Clean, 12 Dec rules v2 (separate reads) | **Clean, rules v3 (this run)** | Damaged, rules v2 (run 2) | **Damaged, rules v3 (this run)** |
| --- | --- | --- | --- | --- |
| Fields read right | 346/360 | **348/360 (96.7%)** | 339/360 | **342/360 (95.0%)** |
| Real mismatches flagged | 28/28 | **28/28** | 28/28 | **25/28, the other 3 sent to review** |
| Missed mismatches | 0 | **0** | 0 | **0** |
| False alarms | 2 | **1** | 6 | **3** |
| Wrong but shown as certain | 2 (p23, p32) | **1 (p32)** | 4 | **3 (d11, d14, d32)** |
| Pairs sent to human review | 4/40 | **4/40** | 6/40 | **9/40** |

**No real mismatch was missed in any run on the current design: 0 of 112 across the four runs since the separate-reads fix.**
Every remaining wrong-but-certain result is a false alarm read with high confidence, so rules v3 cannot catch it: a Bangla
mother's name on the NID misread as another valid-looking name (p32 and d32 "সাহসুনা" for "মাহমুদা", d11 "সাজেদা" for
"নাজমা", both again), and on d14 a dim SSC photo read "RORSANA" for "ROKSANA" (that pair's real date mismatch was found).
A re-score of the earlier readings with rules v3 had predicted 2 false alarms on the damaged set; the live run gave 3, because the AI's readings vary
from run to run.

**Cost.** The run recorded the tokens of every check (both photos): 3,232 input tokens each, and on average 329 output
tokens with `gemini-3.5-flash-lite`. At paid-tier prices that is about $0.0018 (Tk 0.22) per check with that model, and Tk 0.24 on
average for the mix the runs actually used (a few photos went to `gemini-3.6-flash`); see BUSINESS_MODEL.md. `node eval/cost.mjs <results .jsonl>` recomputes it.

## Earlier run: 12 December 2026, rules v2, separate reads

### How that run was done

- **Date and endpoint.** 12 December 2026, against the production endpoint `https://sheba-ai-three.vercel.app/api/vision`, after commit `aca7ef4` was deployed. That code uses rules v2 (below) and reads **each photo in its own request** (see the damaged-photo section for why). The images are the repo's `eval/dataset/images`, fetched unchanged and sent one pair at a time from a browser; the Gemini key stays in Vercel's environment.
- **What was saved.** The server's full answer per pair (document type, quality, every field value and confidence, comparison per field, review level): `run-2026-12-12-separate-reads.jsonl`. The browser file it came from has FNV-1a hash `e31ba8e2` (both runs of that session, clean and damaged).
- **Model.** All 40 pairs were read by `gemini-3.5-flash-lite`: on the free tier the server falls back to it when `gemini-3.6-flash` does not answer in time.

### Clean set: that run compared with earlier ones

| Measure | 1 Dec, rules v1, one request | Same readings, rules v2 (re-score) | **12 Dec, rules v2, separate reads** |
| --- | --- | --- | --- |
| Fields read right | 347/360 | 347/360 | **346/360 (96.1%)** |
| Real mismatches found | 28/28 | 28/28 | **28/28** |
| Missed mismatches | 0 | 0 | **0** |
| False alarms | 4 | 1 | **2** |
| Precision | 87.5% | 96.6% | **93.3% (28/30)** |
| Wrong but shown as certain | 3 (p09, p24, p32) | 1 (p32) | **2 (p23, p32)** |

On clean images the separate reads change nothing measurable: one field and one false alarm either way is within
the noise of 40 pairs (one pair is 2.5 points). Both remaining wrong-but-certain results are **false alarms** from a Bangla name on
the NID misread as another valid-looking name with high confidence (p32 "সাহসুলা" for "মাহমুদা", the same pair as
before; p23 "আহিযা" for "আছিয়া"). No real mismatch was missed. In the app a false alarm is not hidden: the field is
shown to the citizen with both values side by side, and the draft is not final until they confirm it.

## Earlier run: 1 December 2026

### How the 1 December run was done

- **Date and endpoint.** 1 December 2026, 15:52–16:01 BST, against the production endpoint `https://sheba-ai-three.vercel.app/api/vision`, which runs the same `checkDocuments()` code. The requests were sent one by one from a browser, with the free-tier Gemini key held only in Vercel's environment.
- **What the server answered.** For each pair the server's reading (document type, quality, every field value and confidence) and its decisions (comparison status per field, review level) were saved. They are in `run-2026-12-01-live-raw.txt`, one line per pair, verified character by character against the browser copy with a hash per line.
- **Consistency check.** `run-2026-12-01-live.jsonl` rebuilds each pair from those readings with the repo's rules. The rebuilt decisions match the live server's decisions for 40 of 40 pairs.
- **Model.** 39 of 40 pairs were read by `gemini-3.5-flash-lite` and 1 by `gemini-3.6-flash`. The server tries `gemini-3.6-flash` first and falls back when it does not answer in time, so on the free tier the lighter model did nearly all the reading. Some requests needed a retry after rate limiting; none failed in the end.

### What the 1 December run found

| Pair | What went wrong | Effect in the app |
| --- | --- | --- |
| p09, p24 | The model wrote **Ethiopic letters** inside the Bangla father's name on the NID ("জয়ናল" for "জয়নাল") and marked it high confidence | False "father's name mismatch", **shown without a warning** |
| p23 | Same Ethiopic letters, plus a misread mother's name | Flagged for human review (correct behaviour) |
| p32 | Mother's name on the NID misread as a different, valid-looking Bangla name ("সাহসুদা" for "মাহমুদা"), high confidence | False "mother's name mismatch", **shown without a warning** |
| p23, p37, p39 | "আছিয়া" misread as "আহিয়া" (one letter) | The cross-script near-miss rule sent these to human review instead of a verdict (correct behaviour) |
| p29 | Father's name misread with medium confidence | Sent to human review (correct behaviour) |

Every real mismatch (28 of 28) was found. All errors were in **Bangla-script names on the NID**. English text, dates and document types were read correctly in all 40 pairs.

### Fix made after that run (rules v2)

A name or date can only contain Bangla letters, Latin letters, digits and simple punctuation. `lib/doccheck.js` now forces the confidence of any field containing other characters to "low". A low-confidence read can neither confirm nor flag a mismatch, so the field goes to human review. This is a general rule, not tuned to these names, and it has a unit test.

**Re-scoring the same 40 readings with rules v2.** This is not a new run: the AI's readings are identical, only the rules changed. Full output: `rescore-2026-12-01-rules-v2.jsonl` and `-summary.json`.

| Measure | Live run (rules v1, above) | Same readings, rules v2 |
| --- | --- | --- |
| False positives | 4 | 1 |
| Precision | 87.5% | 96.6% (28/29) |
| Recall | 100% | 100% |
| Wrong but shown as certain | 3 (p09, p24, p32) | 1 (p32) |
| Pairs sent to human review | 4 of 40 | 6 of 40 |

The remaining wrong-but-certain result (p32) is a plausible-looking misread that no character rule can catch. It is why the app never finalises a draft without the citizen confirming every corrected field. The 12 December runs above are those fresh runs, on rules v2 and with each photo read separately.
