## How this run was done

- **Date and endpoint.** 1 December 2026, 15:52–16:01 BST, against the production endpoint `https://sheba-ai-three.vercel.app/api/vision`, which runs the same `checkDocuments()` code. The requests were sent one by one from a browser, with the free-tier Gemini key held only in Vercel's environment.
- **What the server answered.** For each pair the server's reading (document type, quality, every field value and confidence) and its decisions (comparison status per field, review level) were saved. They are in `run-2026-12-01-live-raw.txt`, one line per pair, verified character by character against the browser copy with a hash per line.
- **Consistency check.** `run-2026-12-01-live.jsonl` rebuilds each pair from those readings with the repo's rules. The rebuilt decisions match the live server's decisions for 40 of 40 pairs.
- **Model.** 39 of 40 pairs were read by `gemini-3.5-flash-lite` and 1 by `gemini-3.6-flash`. The server tries `gemini-3.6-flash` first and falls back when it does not answer in time, so on the free tier the lighter model did nearly all the reading. Some requests needed a retry after rate limiting; none failed in the end.

## What the evaluation found

| Pair | What went wrong | Effect in the app |
| --- | --- | --- |
| p09, p24 | The model wrote **Ethiopic letters** inside the Bangla father's name on the NID ("জয়ናল" for "জয়নাল") and marked it high confidence | False "father's name mismatch", **shown without a warning** |
| p23 | Same Ethiopic letters, plus a misread mother's name | Flagged for human review (correct behaviour) |
| p32 | Mother's name on the NID misread as a different, valid-looking Bangla name ("সাহসুদা" for "মাহমুদা"), high confidence | False "mother's name mismatch", **shown without a warning** |
| p23, p37, p39 | "আছিয়া" misread as "আহিয়া" (one letter) | The cross-script near-miss rule sent these to human review instead of a verdict (correct behaviour) |
| p29 | Father's name misread with medium confidence | Sent to human review (correct behaviour) |

Every real mismatch (28 of 28) was found. All errors were in **Bangla-script names on the NID**. English text, dates and document types were read correctly in all 40 pairs.

## Fix made after this run (rules v2)

A name or date can only contain Bangla letters, Latin letters, digits and simple punctuation. `lib/doccheck.js` now forces the confidence of any field containing other characters to "low". A low-confidence read can neither confirm nor flag a mismatch, so the field goes to human review. This is a general rule, not tuned to these names, and it has a unit test.

**Re-scoring the same 40 readings with rules v2.** This is not a new run: the AI's readings are identical, only the rules changed. Full output: `rescore-2026-12-01-rules-v2.jsonl` and `-summary.json`.

| Measure | Live run (rules v1, above) | Same readings, rules v2 |
| --- | --- | --- |
| False positives | 4 | 1 |
| Precision | 87.5% | 96.6% (28/29) |
| Recall | 100% | 100% |
| Silent errors | 3 (p09, p24, p32) | 1 (p32) |
| Pairs sent to human review | 4 of 40 | 6 of 40 |

The remaining silent error (p32) is a plausible-looking misread that no character rule can catch. It is why the app never finalises a draft without the citizen confirming every corrected field. The next full run, on the deployed rules v2, will replace this table with fresh numbers.
