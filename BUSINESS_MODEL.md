# Sheba AI · Business model

**Citizens never pay.** They are the people brokers overcharge today, so charging them would rebuild the problem.
The money comes from organisations that already help citizens with these papers and lose time and customers when
applications are rejected.

Every market number below has a source at the end of this page. Prices and adoption rates are **our assumptions,
not yet tested with customers**, and are marked as such.

## Who pays, and why

| Customer | What we know (sourced) | What they get | Price (assumption) |
| --- | --- | --- | --- |
| **Digital centres** (Union, Pourashava and City Digital Centres) | More than 8,000 centres and 16,000+ entrepreneurs (BSS, May 2026; UNDP gives more than 9,500 counting all centre types, we use the lower figure); NID registration and correction is one of their services; entrepreneurs earn from service charges | "Sheba Desk": the same checklist, document check and printable case file for the citizen in front of them, in Bangla, with voice input. Fewer rejected applications means repeat customers and less time per case | Tk 300 per centre per month |
| **Recruiting agencies** | 2,646 licensed agencies; 1,132,519 workers went abroad for jobs in 2025, each needing a passport whose details must match their NID and certificates | A document readiness pre-check per worker before the passport application, through the web app or the MCP / API tools | Tk 50 per worker checked |
| **Bangladesh missions abroad and migrant-worker help desks** | Most 2025 migrants went to a few countries, about two thirds to Saudi Arabia | A licensed, branded help desk assistant on the same verified sources, through the MCP server | Annual licence, to be priced per mission |

## First year, bottom-up (illustrative)

| Line | Assumption | Revenue |
| --- | --- | --- |
| Digital centres | 5% of 8,000 centres = 400 centres × Tk 300 × 12 months | Tk 14.4 lakh |
| Recruiting agencies | 132 partner agencies (5% of 2,646) × 428 workers each, the 2025 average per agency (1,132,519 ÷ 2,646) = 56,496 checks × Tk 50 | Tk 28.2 lakh |
| **Total** | | **Tk 42.6 lakh** |

This uses the average agency size; real agencies differ a lot in size, so the first partners should be chosen by the number of workers they send.

This is a small first year on purpose: it only needs a few hundred paying centres and a few agencies. Growth comes
from (1) more services per centre once each new service has verified sources and an evaluation, (2) licensing the
rules engine and source checker, which are not tied to Bangladesh, to public-service help desks in other countries.

## What it costs to run

The public demo runs on free tiers (Vercel Hobby, Gemini API free tier), which is only acceptable for synthetic
documents. A paying customer means real documents, so a paid, billing-linked Gemini project and a paid hosting plan
are required first (see PRIVACY.md). Both are switched on only when the first customer pays, so nothing is spent
before revenue: about 9 centre subscriptions (Tk 2,700), or 50 agency checks a month (Tk 2,500), cover the Vercel Pro fee.

**AI cost per document check, measured.** The 12 December evaluation runs recorded the tokens of 80 live checks (two
photos each): 3,232 input tokens per check, and on average 329 output tokens with `gemini-3.5-flash-lite`, the model that
read almost every photo. Priced at the paid tier ($ per 1M tokens) and Tk 124.75 per US dollar:

| Model reading both photos | Price per 1M tokens (input / output) | Cost per check |
| --- | --- | --- |
| gemini-3.5-flash-lite (what the runs used) | $0.30 / $2.50 | about $0.0018 = **Tk 0.22** |
| gemini-3.6-flash, through 31 Dec 2026 | $0.75 / $3.75 | about $0.0079 = **Tk 0.98** |
| gemini-3.6-flash, from 1 Jan 2027 | $1.50 / $7.50 | about $0.016 = **Tk 1.97** |

The gemini-3.6-flash rows rest on only 3 photos it read (it writes more output, including its thinking tokens), so
they are an estimate. `node eval/cost.mjs <results .jsonl>` recomputes all of this from the saved runs.

**Margin.** Even with the more expensive model, the AI costs about Tk 2 of the Tk 50 an agency pays per check (about
96% left before fixed costs). A digital centre at Tk 300 per month stays above its AI cost up to about 150 checks a
month on the more expensive model, or about 1,350 on the lighter one; past that, per-check bundles fit better. Fixed costs at launch: hosting on Vercel Pro at $20 per seat per
month (about Tk 2,500), which the first year's revenue above covers many times over. Chat answers use the same models
and are not counted here.

## How we will know if the model is wrong

We have not tested prices with customers, so the first months after launch are set up to prove us wrong quickly:

- **Digital centres:** a 14-day free trial, then Tk 300 per month. If fewer than 1 in 5 trial centres pay, we switch
  to prepaid per-check bundles (for example via bKash) instead of a subscription.
- **Recruiting agencies:** per-worker pricing from day one. If agencies use the check but will not pay Tk 50, we test
  Tk 20 with a minimum monthly volume before dropping the segment.
- **Getting customers costs little:** both start in the browser with no integration, and a partner system can reuse
  the rules through the MCP tools, which need no AI calls and so cost nothing per use.

## What is not proven yet

- **Willingness to pay is untested.** The free trial and the switch points above are how it will be tested.
- **Accuracy on real phone photos is unmeasured.** The evaluation uses synthetic documents, including damaged photos
  (EVALUATION.md). A pilot needs consent-based real photos first.
- **The government could build the same thing.** Our answer is to work with it: the MCP tools let a government or
  partner system reuse Sheba AI's verified sources and rules instead of competing with them.

## Sources

- Digital centres and entrepreneurs: BSS, 17 May 2026, "more than 16,000 entrepreneurs are working in over 8,000 digital centres": https://www.bssnews.net/others/387758 · UNDP Bangladesh, "more than 9,500 Digital Centres": https://www.undp.org/bangladesh/news/empowering-digital-centre-entrepreneurs-better-citizen-services
- NID services at Union Digital Centres: national portal page of a union parishad (Jhenaidah): https://sbkup.jhenaidah.gov.bd/en/site/page/R8Kn-%E0%A6%95%E0%A6%BF-%E0%A6%95%E0%A6%BF-%E0%A6%B8%E0%A7%87%E0%A6%AC%E0%A6%BE-%E0%A6%AA%E0%A6%BE%E0%A6%AC%E0%A7%87%E0%A6%A8
- Entrepreneurs charge for services: a2i: https://a2i.gov.bd/?p=8290 · TBS, centres charging Tk 100–150 per service: https://www.tbsnews.net/node/960076
- Workers abroad in 2025 (1,132,519): Minister's statement in parliament, The Financial Express: https://thefinancialexpress.com.bd/national/over-113m-bangladeshis-employed-abroad-in-2025
- Destinations (Saudi Arabia about two thirds): The Bangladesh Monitor, BMET data: https://www.bangladeshmonitor.com.bd/news-pdf/around-113-million-bangladeshis-fly-abroad-for-jobs-in-2025
- Gemini API prices: https://aistudio.google.com/docs/pricing (checked 12 December 2026) · Vercel Pro, $20 per user per month: https://vercel.com/pricing · Exchange rate, Tk 124.75 per US dollar: Bangladesh Bank, 23 November 2026: https://www.bb.org.bd/econdata/exchange_rate/exchange_rate_23_11_2026.pdf
- Licensed recruiting agencies (2,646): Bonik Barta, BMET data: https://en.bonikbarta.com/bangladesh/dwE5U87Vuw4FUkVl/
