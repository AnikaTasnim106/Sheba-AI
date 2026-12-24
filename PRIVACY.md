# Sheba AI · Privacy and data handling

This page describes exactly what happens to a citizen's data in Sheba AI, where it goes, how long it exists, and how each promise is **tested** rather than only stated. Last reviewed: 12 December 2026.

## Current status, in one paragraph

The public demo runs on the **Gemini API free tier**. Google's terms let it use free-tier inputs to improve its products, and human reviewers may read them. **Until launch, Sheba AI processes only synthetic sample documents** (the labelled samples in the app and the 40 synthetic pairs in `eval/`). The app tells users not to upload real documents. Moving to a paid, billing-linked Gemini project (or Vertex AI) is a **launch requirement**, listed at the end of this page, not something already done.

## What data exists, where, and for how long

| Data | Where it exists | How long | Stored by us? |
| --- | --- | --- | --- |
| Chat messages | Browser memory; sent to our function and to Gemini for one reply | Until the tab is closed or reset | No |
| An income figure typed in chat (income tax estimate) | Browser memory; sent in the message like any other chat text | Until the tab is closed or reset | No |
| ID-like numbers typed in chat (10–17 digits) | Replaced with ••••• in the browser **before** sending | Never leave the device | No |
| Document photos | Browser memory → our Vercel function's memory → Gemini | Our side: the length of one request (a few seconds; median 1–6 s, 95% under about 16 s in the evaluation runs) | No |
| Fields read from the photos (names, date of birth) | Sent back to the browser, shown in the case file | Until the tab is closed | No |
| ID, roll and registration numbers on documents | The AI is told never to output them. On our server, any 10+ digit number anywhere in its reply is removed, any run of 5+ digits is removed from its free-text note, and a name containing digits is treated as unreadable | Not returned (tested with a planted 13-digit ID and a 6-digit roll number) | No |
| IP address | Our function's memory, for rate limiting only (timestamps of the last 60 s); Vercel's platform request logs | Ours: 60 s, in memory. Vercel runtime logs: 1 h on Hobby, 1 day on Pro | No |
| Form draft | Browser memory; copied to the clipboard only when the user presses "copy" | Until the tab is closed | No |
| Portal form guide answers (name, address, emergency contact and similar, typed by the citizen) | Browser memory only; copied to the clipboard only when the user presses "copy". Never sent to our server or the AI. NID and passport numbers are not asked for | Until the tab is closed | No |
| "My documents" scans (optional) | Only if the citizen presses "ফাইল রাখুন" and picks a file: kept in that browser's IndexedDB on their own device. Never uploaded; "সব মুছে ফেলুন" deletes them all. The app warns not to use it on a shared computer. Photos sent for the document check are never kept here | On the citizen's device until they delete them | No |
| Voice input (🎤, optional) | The browser's own speech recognition turns speech into text. In Chrome the audio goes to Google for this, under Google's terms, before Sheba AI can mask anything, so the first press of 🎤 only shows a notice (audio goes to Google; do not say ID numbers) and listening starts on the second press. Sheba AI never receives or records audio, only the resulting text, which is masked like typed text | Sheba AI: never | No |
| Shared or printed case file | Only when the user presses "WhatsApp-এ পাঠান" or "প্রিন্ট / PDF". The text holds the checklist, fee, portal link and draft; values read from documents are left out until the citizen has confirmed them. For income tax, the draft includes the figures the citizen typed (taxable income, rebate, tax already paid) and the estimate. No ID numbers are in it | Wherever the user sends or saves it | No |

There are no accounts, no database, no cookies set by Sheba AI, and no analytics.

## The pipeline, step by step

1. **In the browser** (`public/index.html`)
   - Before the user's own photos are sent, they must tick a consent notice (photos are not stored, they go to Google Gemini only to be read, and the demo is for sample documents only). The built-in sample documents need no consent.
   - The user picks a photo. It is drawn onto a canvas, scaled down to at most 1400 px and re-encoded as JPEG. Re-encoding drops the photo's EXIF metadata, including any GPS location and camera details.
   - Photos stay in page memory. Old previews are released (`URL.revokeObjectURL`) when replaced. Nothing is written to localStorage, sessionStorage or cookies, and document-check photos are never written to IndexedDB. The only IndexedDB use is the optional "My documents" list above, filled only by files the citizen picks for it.
   - Chat text is checked for ID-like numbers, which are masked before anything is sent.
2. **To our server** over HTTPS (`POST /api/vision`, 4 MB at most). The app sends 2 photos (NID and one proof document); the endpoint accepts up to 3, so a second proof document (for example a birth certificate next to the SSC) can be checked against the first.
3. **In our Vercel serverless function** (`api/vision.js`, `lib/doccheck.js`)
   - The photos exist only as variables in memory. The code has no file writes, no database or storage client and no logging statements. References are dropped when the request finishes.
   - The response carries `Cache-Control: no-store`, so neither the browser nor Vercel's CDN caches it.
   - The only per-user data kept between requests is the IP address with request timestamps, in memory, for 60 seconds, to rate-limit the public demo.
4. **To Google Gemini** (`lib/gemini.js`)
   - Each photo is sent inline in its own `generateContent` request (so one document's reading cannot be influenced by the other), with the API key in a request header (never in the URL or in the code). Nothing else about the user is sent: no IP address and no chat history.
   - Sheba AI does **not** use the File API, context caching, Grounding with Google Search, the Interactions API or the Live API, which are the Gemini features that store data for longer (see the provider terms below).
   - The model is instructed to only read the documents and never to output ID numbers.
5. **Back on our server:** every value in the AI's reply passes through `scrubIds`, which removes any 10+ digit number (also when split by spaces or hyphens). Every free-text string (document label, photo issues, note) also loses any run of 5+ digits, so roll and registration numbers cannot come back, and a name containing digits is dropped as unreadable. Mismatch and review decisions are then made by deterministic code, not by the AI.
6. **In the browser:** the citizen reviews every flagged field and confirms the draft. Sheba AI never submits anything to a government portal; the citizen does that themselves on the official site.

## Provider terms (checked 1 December 2026)

**Gemini API, free tier ("Unpaid Services")**, from the [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms) (last updated 28 April 2026):
- Google uses submitted content and responses to provide, improve and develop its products and machine-learning technologies.
- Human reviewers may read and annotate inputs and outputs (after disconnecting them from the account and API key). The terms tell developers not to submit sensitive, confidential or personal information.
- **Consequence for us:** real identity documents must never be processed on the free tier. This is why the demo uses only synthetic samples.

**Gemini API, paid tier ("Paid Services")**: a Gemini API project counts as paid only when it is accessed through a Cloud project with an **active billing account**.
- Google does not use prompts (including images) or responses to improve its products; processing follows the Data Processing Addendum.
- Prompts and responses are still logged for a limited period solely to detect abuse. Google's [abuse-monitoring page](https://ai.google.dev/gemini-api/docs/usage-policies) gives this period as **55 days**; authorised Google staff may review content flagged by its systems.
- The **Logs and Datasets** feature is a separate, developer-owned log. Per Google's [logging page](https://ai.google.dev/gemini-api/docs/logs-policy), it is **on by default** for `generateContent` calls in projects created on or after 26 October 2026, with up to 55-day retention. It must be switched off in AI Studio for Sheba AI's project.
- The **Contributor Tier** (discounted tokens) puts data back under free-tier terms. It must not be enabled.
- For guaranteed zero data retention (no abuse-monitoring log), Google points to **Vertex AI** with an enterprise data processing agreement.

**Vercel (hosting):** runtime logs record request metadata (path, status, duration), not request bodies, and our code writes nothing to them. Retention: 1 hour on Hobby, 1 day on Pro. Source: [Vercel runtime log limits](https://vercel.com/docs/logs/runtime).

**Google Fonts:** the page loads its Bangla typefaces from fonts.googleapis.com, so the visitor's browser contacts Google for the font files. No document data is involved. Self-hosting the fonts would remove this request (a launch item).

## How the promises are enforced

`node scripts/privacy-check.mjs` runs on every push (`.github/workflows/checks.yml`) and fails the build if any check fails.

**Static checks:**
- No file writes, no logging statements and no database or storage client in the server code.
- The deployed app has zero npm dependencies.
- No API key in any repo file.
- No browser storage APIs in the app.
- ID masking exists in the browser, and scrubbing exists on the server.

**Runtime test:** the real `/api/vision` handler is called with a fake photo while Gemini is replaced by a stub that plants an ID number in its reply. The test passes only if all of these hold:
- No file is written during the request.
- Nothing is printed to the logs.
- The planted ID number is removed from the response.
- The photo is not echoed back, and the response is `no-store`.
- Photos go only to the Gemini endpoint.
- The user's IP is not sent to the AI provider, and nothing besides the photos is sent.

Current result: 20/20 checks pass.

## The MCP server

`mcp/server.mjs` gives other AI assistants the same knowledge base and comparison rules. It runs on the machine of whoever installs it and talks only to the assistant that started it (stdio). Its three tools are read-only and take text, never photos. They call no AI model, open no network connection, write no files and log nothing. If an ID number is slipped into the input, it is removed from the output. `cd mcp && node test.mjs` checks all of this on every push. What the host assistant itself does with the conversation is governed by that assistant's own terms.

## Data used to build and test Sheba AI

- **Knowledge base:** public pages only (official government portals and published news), listed with URLs and verification dates in `kb/knowledge-base.json`.
- **Evaluation:** 40 synthetic document pairs of fictional people, watermarked "SAMPLE · NOT A REAL DOCUMENT" with all-zero ID numbers. No real person's document has been used anywhere.

## Launch requirements (not done yet)

1. Move the Gemini API key to a billing-linked Cloud project (paid tier), or to Vertex AI if zero data retention is required.
2. Turn off Logs and Datasets for that project in AI Studio, and never enable the Contributor Tier.
3. Bangla consent notice before the first upload of the user's own photos: in place in the demo since 12 December 2026. At launch, review its wording for real documents and the paid-tier terms.
4. Self-host the fonts.
5. Re-run `scripts/privacy-check.mjs` and the evaluation on the production configuration.
6. Review this page against the provider terms in force at launch.
