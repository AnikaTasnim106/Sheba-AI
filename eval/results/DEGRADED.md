## Damaged photos (live run, 2026-12-12)

The same 40 synthetic pairs, each given one kind of photo damage on both images (8 pairs per kind), to see how the
check behaves on the kind of pictures people actually take. Same people, same truth, same expected answers as the
clean run above. Images: `eval/dataset-degraded/` (the exact files sent). Answers: `eval/results/degraded-2026-12-12-live.jsonl`.
Sent one by one from a browser to the production endpoint `https://sheba-ai-three.vercel.app/api/vision` (rules v2), 13:19–13:30 UTC.
Pairs scored: **40 of 40** · model(s): gemini-3.6-flash (22), gemini-3.5-flash-lite (18).

| Damage | Pairs | Fields read right | Real mismatches flagged | Sent to review instead | Missed | False alarms | Pairs sent to human review | Silent errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Out of focus | 8 | 68/72 (94.4%) | 3/4 | 0 | 1 | 0 | 0/8 | **1** (d36) |
| Glare spot | 8 | 71/72 (98.6%) | 4/4 | 0 | 0 | 1 | 0/8 | **1** (d32) |
| Tilted, card smaller in frame | 8 | 70/72 (97.2%) | 4/4 | 0 | 0 | 0 | 1/8 | **0** |
| Dim room with sensor noise | 8 | 68/72 (94.4%) | 3/4 | 0 | 1 | 0 | 2/8 | **1** (d14) |
| Small, heavily compressed copy | 8 | 70/72 (97.2%) | 12/12 | 0 | 0 | 0 | 0/8 | **0** |
| **All damaged** | 40 | 347/360 (96.4%) | 26/28 | 0 | 2 | 1 | 3/40 | **3** (d14, d32, d36) |

"Silent error" means a wrong result shown without a review warning, the outcome that matters most. A field the
system was unsure about and sent to the citizen to check counts as "sent to review", not as a miss.
