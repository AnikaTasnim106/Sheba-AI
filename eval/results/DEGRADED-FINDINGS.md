### What the damaged-photo run found

Most damage was handled: 96.4% of fields were read right, the same share as on clean images, and every real mismatch
on tilted or compressed photos was found. Three pairs gave a wrong result without a review warning:

| Pair | Damage | What went wrong | Effect |
| --- | --- | --- | --- |
| d14 | Dim | The SSC birth year 1999 was read as **1998, the year printed on the NID**, with high confidence | A real date-of-birth mismatch was **missed** |
| d36 | Blur | The SSC name "MAHMUDUL" was read as **"MAHMODUL", the spelling on the NID**, with high confidence | A real name mismatch was **missed** |
| d32 | Glare | The same NID mother's-name misread as p32 in the clean run ("সাহসুদা" for "মাহমুদা") | A false mismatch, as before |

**The two misses have the same cause.** Both documents were read in one request, and when one value was hard to read
the model wrote the value from the other document. Of the 13 field readings that were wrong in this run, exactly these two were
copies of the other document, and they are the two missed mismatches. This is the most harmful kind of error for this
app, because it hides the very mismatch the citizen needs to fix. The model also rated 55 of the 80 damaged photos "good" and gave 12 of the 13 wrong readings
"high" confidence, so confidence alone would not have caught them.

**Fix (12 December 2026):** `lib/doccheck.js` now reads each photo in its own request, in parallel, so neither reading
can see the other document. The numbers above are from the code before this fix. The next run, on the deployed fix,
will be added here with both the clean and the damaged sets.
