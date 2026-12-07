# Sheba AI · Congress Day pitch (3 minutes)

Format: 30 s problem → 90 s live demo, uninterrupted → 60 s results, responsible AI, privacy, scale, next step.
About 130 spoken words per minute. Lines in **bold** are said aloud. Lines in *italics* are what happens on screen.

Before going on stage:
- Open https://sheba-ai-three.vercel.app in a fresh tab and press "নতুন করে শুরু" (start over).
- Zoom the browser to 125%.
- Check the green "লাইভ AI" pill.
- Keep the demo video open in another tab as a backup.

---

## 0:00–0:30 · The problem (one speaker)

**"Rahima's NID says she was born on 12 March. Her SSC certificate says the 21st. That one digit blocks her passport, her bank account and her job.**

**The rules are spread across portals, circulars and news, so people pay brokers. One broker was caught taking one lakh five thousand taka for a single correction.**

**Sheba AI takes her from her first question to a draft she has checked herself, in Bangla."**

*Screen: the app, empty case file.*

## 0:30–2:00 · Live demo (90 s, no slides, keep talking while it works)

| Time | Screen | Say |
| --- | --- | --- |
| 0:30 | Type: `amar NID te jonmo tarikh vul, ki korbo?` | **"She writes the way she talks: Banglish, with a spelling mistake."** |
| 0:38 | It asks where she is → click "বাংলাদেশে আছি" | **"It asks only the one question that changes the answer."** |
| 0:45 | Case file fills; point at the ✓ অফিসিয়াল chips beside each step | **"Every step shows the exact source behind it. A green tick is an official government page, with the date we last verified it. News reports are labelled as news."** |
| 0:58 | Click "ডকুমেন্ট মিলিয়ে দেখুন" → "নমুনা ডকুমেন্ট দিয়ে চেষ্টা করুন" → "মিলিয়ে দেখুন" | **"Now the documents. These are labelled samples, because this demo never takes real IDs."** |
| 1:05 | Wait for the result (about 15–20 s) | **"Gemini only reads the two photos and rates how sure it is of every field. It never decides what is wrong. Our rules do the comparison, including Bangla names against English ones, and MD versus Mohammad. While it reads: ID numbers are never shown, and the photos are never stored."** |
| 1:25 | Result appears; point at the date-of-birth row and the confidence dots | **"Date of birth: 12 March on the NID, 21 March on the SSC. Everything else matches. Each dot is the AI's confidence. If a photo is blurry or a field is uncertain, Sheba AI does not guess. It sends that field to the citizen to check, and it won't fill the draft."** |
| 1:42 | Scroll the case file to the review card; the proof value is selected | **"She confirms which value is right."** |
| 1:48 | Click "খসড়া চূড়ান্ত করুন"; the ✓ stamp appears | **"Only now is the draft final. It is a reviewed draft. She submits it herself on the official portal, and pays the fee only through bKash or Rocket, never to a broker."** |

If the AI is slow (over 30 s): say **"It's reading the two photos now,"** and keep going. If it fails, switch to the backup video at the same point without comment.

## 2:00–3:00 · Results, responsible AI, privacy, scale (60 s)

**"We measured it on 40 synthetic NID and SSC pairs, through the live app, with blurred and tilted photos. Sheba AI read 96.4% of fields exactly right and caught all 28 real mismatches. It also gave 4 false alarms, and 3 errors reached the user without a warning.**

**The test showed why: the model sometimes put letters from another alphabet inside Bangla names. A new rule now catches that; on the same readings, silent errors drop to one. That is why the citizen always confirms the draft.**

**Privacy is tested on every code change, and we use only synthetic documents until our paid-tier launch. Next: a real-user pilot, then verified mission workflows abroad. Sheba AI: the citizen's side of the counter."**

---

### Numbers used (from EVALUATION.md, live run on 1 Dec 2026)

| Said in the pitch | Where it comes from |
| --- | --- |
| 96.4% of fields read exactly right | Section 1: 347/360 |
| All 28 real mismatches caught | Section 2: recall 100% |
| 4 false alarms, 3 silent errors | Sections 2 and 3, live run with rules v1 |
| Silent errors drop to one on the same readings | "Fix made after this run": re-scored, not a fresh run |

If the team re-runs the evaluation before 26 Dec, say the new numbers instead. A judge who opens the repo must find the number you said. If asked about the remaining silent error: it was a valid-looking misread of a Bangla name, which no character rule can catch; the citizen's confirmation step is the safeguard.

### Who says what (suggestion)

- Problem: one speaker.
- Demo: one person drives, another narrates.
- Results: a third speaker.
- The fourth member watches the clock and holds the backup video.

### Likely judge questions, with true answers

- **"Is the confidence just the model's opinion?"** Yes, it is self-reported. That is why EVALUATION.md reports accuracy separately for high, medium and low confidence, and why low confidence blocks a decision rather than making one.
- **"Why synthetic data?"** The free tier's terms allow Google to use inputs. Testing on real IDs there would break the privacy promise. Consented real samples come after the move to the paid tier.
- **"What about NRB users?"** The general abroad flow works today. The mentor's advice was to make the Bangladesh NID journey reliable first; mission-specific steps are next.
- **"What if the government changes a fee?"** The weekly source check fails for pages it can reach, and the report names the changed page and the passages that cite it. Some government sites block foreign servers, so we check those from Bangladesh before each demo. A person re-verifies and updates the date.
