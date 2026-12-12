## Damaged photos

The same 40 synthetic pairs, each given one kind of photo damage on both images (8 pairs per kind), to see how the
check behaves on the kind of pictures people actually take. Same people, same truth, same expected answers as the
clean set. Images: `eval/dataset-degraded/` (the exact files sent). "Wrong but shown as certain" (called silent errors earlier) means a
wrong result without a review warning: either a missed mismatch, the dangerous kind, or a false alarm, which the citizen still sees
and must confirm. A field sent to the citizen to check counts as "sent to review", not as a miss.

### Run 1 · 12 December 2026, both photos read in one request (before the fix)

Sent one by one from a browser to the production endpoint, rules v2. Answers: `eval/results/degraded-2026-12-12-live.jsonl`. Pairs scored: **40 of 40** · model(s): gemini-3.6-flash (22), gemini-3.5-flash-lite (18).

| Damage | Pairs | Fields read right | Real mismatches flagged | Sent to review instead | Missed | False alarms | Pairs sent to human review | Wrong but shown as certain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Out of focus | 8 | 68/72 (94.4%) | 3/4 | 0 | 1 | 0 | 0/8 | **1** (d36) |
| Glare spot | 8 | 71/72 (98.6%) | 4/4 | 0 | 0 | 1 | 0/8 | **1** (d32) |
| Tilted, card smaller in frame | 8 | 70/72 (97.2%) | 4/4 | 0 | 0 | 0 | 1/8 | **0** |
| Dim room with sensor noise | 8 | 68/72 (94.4%) | 3/4 | 0 | 1 | 0 | 2/8 | **1** (d14) |
| Small, heavily compressed copy | 8 | 70/72 (97.2%) | 12/12 | 0 | 0 | 0 | 0/8 | **0** |
| **All damaged** | 40 | 347/360 (96.4%) | 26/28 | 0 | 2 | 1 | 3/40 | **3** (d14, d32, d36) |

### Run 2 · 12 December 2026, each photo read in its own request (after the fix)

Same images, sent the same way, after the fix below was deployed. Answers: `eval/results/degraded-2026-12-12-separate-reads.jsonl`. Pairs scored: **40 of 40** · model(s): gemini-3.5-flash-lite (36), gemini-3.5-flash-lite+gemini-3.6-flash (3), gemini-3.6-flash (1).

| Damage | Pairs | Fields read right | Real mismatches flagged | Sent to review instead | Missed | False alarms | Pairs sent to human review | Wrong but shown as certain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Out of focus | 8 | 66/72 (91.7%) | 4/4 | 0 | 0 | 4 | 1/8 | **2** (d11, d31) |
| Glare spot | 8 | 70/72 (97.2%) | 4/4 | 0 | 0 | 1 | 1/8 | **1** (d32) |
| Tilted, card smaller in frame | 8 | 67/72 (93.1%) | 4/4 | 0 | 0 | 0 | 1/8 | **0** |
| Dim room with sensor noise | 8 | 70/72 (97.2%) | 4/4 | 0 | 0 | 0 | 2/8 | **0** |
| Small, heavily compressed copy | 8 | 66/72 (91.7%) | 12/12 | 0 | 0 | 1 | 1/8 | **1** (d20) |
| **All damaged** | 40 | 339/360 (94.2%) | 28/28 | 0 | 0 | 6 | 6/40 | **4** (d11, d20, d31, d32) |

### degraded-2026-12-12-v3-live.jsonl

Answers: `eval/results/degraded-2026-12-12-v3-live.jsonl`. Pairs scored: **40 of 40** · model(s): gemini-3.5-flash-lite (39), gemini-3.6-flash+gemini-3.5-flash-lite (1).

| Damage | Pairs | Fields read right | Real mismatches flagged | Sent to review instead | Missed | False alarms | Pairs sent to human review | Wrong but shown as certain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Out of focus | 8 | 67/72 (93.1%) | 2/4 | 2 | 0 | 1 | 3/8 | **1** (d11) |
| Glare spot | 8 | 69/72 (95.8%) | 4/4 | 0 | 0 | 1 | 1/8 | **1** (d32) |
| Tilted, card smaller in frame | 8 | 69/72 (95.8%) | 4/4 | 0 | 0 | 0 | 1/8 | **0** |
| Dim room with sensor noise | 8 | 68/72 (94.4%) | 4/4 | 0 | 0 | 1 | 3/8 | **1** (d14) |
| Small, heavily compressed copy | 8 | 69/72 (95.8%) | 11/12 | 1 | 0 | 0 | 1/8 | **0** |
| **All damaged** | 40 | 342/360 (95.0%) | 25/28 | 3 | 0 | 3 | 9/40 | **3** (d11, d14, d32) |
