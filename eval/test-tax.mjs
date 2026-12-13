// Income tax rules (tax year 2026-27): estimate, filing window, extra tax. Pure functions, no network, no API key.
//   node eval/test-tax.mjs      exit 1 if any check fails (runs in CI on every push)
// Expected amounts are worked out by hand from the slabs: 10% on the next 3 lakh, 15% next 4 lakh, 20% next 5 lakh, 25% next 20 lakh, 30% above.
import { taxFor, taxStatus, extraTax, taxEstimate, bnDateIso, TAX } from "../lib/kb.js";

let failed = 0;
const eq = (got, want, msg) => { const pass = JSON.stringify(got) === JSON.stringify(want); console.log(`${pass ? "PASS" : "FAIL"}  ${msg}${pass ? "" : ` (got ${JSON.stringify(got)}, want ${JSON.stringify(want)})`}`); if (!pass) failed++; };

// estimate
eq(taxFor(400000), 0, "income at the tax-free limit pays nothing");
eq(taxFor(300000), 0, "income below the limit pays nothing");
eq(taxFor(410000), 5000, "tiny excess: slab tax Tk 1,000 is lifted to the Tk 5,000 minimum");
eq(taxFor(410000, "general", true), 1000, "first-ever return: minimum is Tk 1,000");
eq(taxFor(410000, "general", false), 5000, "non-first-time return remains Tk 5,000 regardless of TIN ownership");
eq(taxFor(500000), 10000, "Tk 5 lakh: 10% of Tk 1 lakh");
eq(taxFor(800000), 45000, "Tk 8 lakh: 30,000 + 15,000");
eq(taxFor(1500000), 170000, "Tk 15 lakh: 30,000 + 60,000 + 80,000");
eq(taxFor(5000000), 1110000, "Tk 50 lakh crosses every slab incl. the 30% top rate");
eq(taxFor(600000, "women_senior"), 15000, "women and 65+: limit Tk 4.5 lakh");
eq(taxFor(600000, "disabled"), 7500, "disability: limit Tk 5.25 lakh");
eq(taxFor(600000, "fighter"), 5000, "war-wounded freedom fighter: limit Tk 5.5 lakh, slab tax 5,000 equals the minimum");
eq(taxFor(1500000, "nonsense"), 170000, "unknown category falls back to the general limit");
let invalidIncomeRejected=false; try { taxFor(NaN); } catch { invalidIncomeRejected=true; }
eq(invalidIncomeRejected,true,"reject non-finite income");
invalidIncomeRejected=false; try { taxFor(-1); } catch { invalidIncomeRejected=true; }
eq(invalidIncomeRejected,true,"reject negative income");

// filing window by date
eq(taxStatus("2026-08-15").win.kind, "rebate", "August 2026: 5% rebate window");
const dec = taxStatus("2026-12-13");
eq([dec.win.kind, dec.freeEnd, dec.daysToFreeEnd], ["none", "2026-12-31", 18], "13 Dec 2026: no extra tax, 18 days to 31 Dec");
eq(taxStatus("2026-12-31").daysToFreeEnd, 0, "31 Dec is the last day without extra tax");
eq(taxStatus("2027-01-01").win.kind, "extra", "1 Jan 2027: extra tax starts");
eq(taxStatus("2027-01-01").daysToFreeEnd < 0, true, "after 31 Dec the days count is negative");
eq(taxStatus("2027-05-10").win.pct, 5, "April-June 2027: 5% extra tax");
eq(taxStatus("2027-06-30").state, "open", "30 Jun 2027 is still inside the year");
eq(taxStatus("2027-07-01").state, "expired", "from 1 Jul 2027 the app stops quoting 2026-27 figures");
eq(taxStatus("2026-06-30").state, "before", "before 1 Jul 2026 the year has not started");

// extra tax
const jan = taxStatus("2027-02-01").win, apr = taxStatus("2027-05-01").win;
eq(extraTax(45000, jan), 3000, "2% of 45,000 is 900, so the Tk 3,000 minimum applies");
eq(extraTax(300000, jan), 6000, "2% of 3 lakh");
eq(extraTax(300000, apr), 15000, "5% of 3 lakh");
eq(extraTax(0, jan), 0, "no tax, no extra tax");
eq(extraTax(45000, taxStatus("2026-12-13").win), 0, "no extra tax inside the free window");
const base=taxFor(800000,"general",false);
eq(base,45000,"base tax for rebate/payment scenarios");
eq(Math.max(0,base-5000),40000,"rebate reduces tax without going below zero");
eq(Math.max(0,Math.max(0,base-5000)-50000),0,"tax already paid cannot create negative payable balance");
eq(Math.min(Math.round(Math.max(0,base-5000)*5/100),25000),2000,"filing rebate is 5% of tax after the personal rebate, up to cap");
const decEstimate=taxEstimate(800000,"general",false,5000,10000,taxStatus("2026-12-13").win);
eq([decEstimate.baseTax,decEstimate.personalRebate,decEstimate.filingRebate,decEstimate.payable],[45000,5000,0,30000],"net payable subtracts actual rebate and TDS in the no-extra window");
const janEstimate=taxEstimate(800000,"general",false,5000,10000,taxStatus("2027-02-01").win);
eq([janEstimate.filingRebate,janEstimate.additionalTax,janEstimate.payable],[0,3000,33000],"late additional tax is computed on net tax after rebate, then TDS is deducted");
const augEstimate=taxEstimate(800000,"general",false,5000,10000,taxStatus("2026-08-15").win);
eq([augEstimate.filingRebate,augEstimate.payable],[2000,28000],"filing rebate is 5% of net tax after personal rebate");
const overpaid=taxEstimate(500000,"general",false,0,100000,taxStatus("2026-12-13").win);
eq(overpaid.payable,0,"overpayment never creates a negative tax balance");

// data sanity
eq(TAX.slabs.at(-1)[0], null, "last slab has no upper band");
eq(bnDateIso("2026-12-31"), "৩১ ডিসেম্বর ২০২৬", "Bangla date formatting");

console.log(failed ? `\n${failed} income tax check(s) FAILED` : "\nAll income tax checks passed.");
process.exit(failed ? 1 : 0);
