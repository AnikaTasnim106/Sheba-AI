### What the damaged-photo runs found

**Run 1 (before the fix).** Most damage was handled: 96.4% of fields were read right, the same share as on clean
images. Three pairs gave a wrong result without a review warning:

| Pair | Damage | What went wrong | Effect |
| --- | --- | --- | --- |
| d14 | Dim | The SSC birth year 1999 was read as **1998, the year printed on the NID**, with high confidence | A real date-of-birth mismatch was **missed** |
| d36 | Blur | The SSC name "MAHMUDUL" was read as **"MAHMODUL", the spelling on the NID**, with high confidence | A real name mismatch was **missed** |
| d32 | Glare | The same NID mother's-name misread as p32 in the clean runs | A false mismatch |

The two misses have the same cause. Both documents were read in one request, and when one value was hard to read the
model wrote the value from the other document. Of the 13 field readings that were wrong in run 1, exactly these two
were copies of the other document, and they are the two missed mismatches. This is the most harmful error for this
app, because it hides the very mismatch the citizen needs to fix. The model also rated 55 of the 80 damaged photos
"good" and gave 12 of the 13 wrong readings "high" confidence, so confidence alone would not have caught them.

**Fix (12 December 2026).** `lib/doccheck.js` now reads each photo in its own request, in parallel, so neither
reading can see the other document.

**Run 2 (after the fix), same images.**

| Measure | Run 1 (one request) | Run 2 (separate requests) |
| --- | --- | --- |
| Real mismatches found | 26/28 | **28/28** |
| Missed mismatches | 2 (d14, d36) | **0** |
| False alarms | 1 | 6 |
| Silent errors | 3 (d14, d32, d36) | 4 (d11, d20, d31, d32) |
| Fields read right | 347/360 | 339/360 |
| Model | 3.6-flash 22 pairs, 3.5-flash-lite 18 | 3.5-flash-lite for at least one photo in 39 of 40 pairs |

The fix did what it was for: **no real mismatch was missed in run 2, nor in the clean run on the same code, so 0 of
56 real mismatches were missed across the 80 pairs.** Every remaining silent error is now a **false alarm**: a
Bangla name on the NID misread as another valid-looking name (for example "সাজেদা" for "নাজমা" on a blurred card).
False alarms went up, but the two runs are not a clean comparison of the fix alone: in run 2 the free tier fell back
to the lighter `gemini-3.5-flash-lite` for almost every pair, and its Bangla reading is weaker. We report both runs
as they came out.

A false alarm and a miss are not equally bad in this app. A flagged field is shown to the citizen with both values
side by side, and the draft stays locked until they confirm it, so a wrong flag is something they see and correct
from their own papers. A missed mismatch shows "match" and nothing asks them to look.

**What would reduce the false alarms (not done yet):** a paid-tier model that does not fall back to the lighter one,
and treating a medium-confidence reading as not enough to declare a mismatch on its own. Both need a fresh run to
measure; neither is claimed here.
