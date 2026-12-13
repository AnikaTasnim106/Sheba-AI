// Tests the actual browser income parser embedded in public/index.html.
import fs from "node:fs";
import vm from "node:vm";
const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const readMatch = html.match(/function readIncome\(t\)\s*\{[\s\S]*?\n\}/);
const monthlyMatch = html.match(/function isMonthlyIncome\(t\)\s*\{[^\n]*\}/);
if (!readMatch || !monthlyMatch) throw new Error("Income parser not found in public/index.html");
const asciiDigits = s => s.replace(/[০-৯]/g, c => "০১২৩৪৫৬৭৮৯".indexOf(c));
const context = { asciiDigits };
vm.createContext(context);
vm.runInContext(`${readMatch[0]}\n${monthlyMatch[0]}`, context);
let failed = 0;
function eq(got, want, label) {
  const ok = got === want;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${ok ? "" : ` (got ${got}, expected ${want})`}`);
  if (!ok) failed++;
}
eq(context.readIncome(asciiDigits("মাসে ৫০ হাজার টাকা বেতন")), 600000, "Bangla monthly amount converts to annual amount");
eq(context.readIncome("monthly salary 50k"), 600000, "Banglish monthly 50k converts to annual amount");
eq(context.readIncome("monthly 50k"), 600000, "monthly shorthand 50k is recognized without salary keyword");
eq(context.readIncome("50k/month"), 600000, "slash-month shorthand is annualized");
eq(context.readIncome("50k/mo"), 600000, "slash-mo shorthand is annualized");
eq(context.readIncome("মাসে 5000 টাকা"), 60000, "small explicit monthly amount is annualized rather than discarded");
eq(context.readIncome("8 lakh annual taxable income"), 800000, "annual lakh amount stays annual");
eq(context.readIncome("600000"), 600000, "plain annual amount is recognized");
eq(context.readIncome("5000"), null, "small ambiguous standalone number is rejected");
eq(context.isMonthlyIncome("মাসে ৫০ হাজার"), true, "Bangla monthly period is detected for confirmation");
eq(context.isMonthlyIncome("monthly salary"), true, "English monthly period is detected for confirmation");
eq(context.isMonthlyIncome("50k/month"), true, "slash-month period is detected for confirmation");
// Taxpayer category detection guards against silently treating older taxpayers as general.
const categoryMatch = html.match(/taxWomen:\/(.*)\//);
if (!categoryMatch) throw new Error("Tax category matcher not found");
const categoryRe = new RegExp(categoryMatch[1]);
eq(categoryRe.test("I am 70 years old"), true, "age 70 qualifies for the senior threshold matcher");
eq(categoryRe.test("age 68"), true, "age 68 is recognized");
eq(categoryRe.test("female taxpayer"), true, "women category is recognized");
if (failed) process.exit(1);
console.log("All income tax input parsing checks passed.");
const calcMatch = html.match(/function calculateTaxEstimate\([\s\S]*?\n\}/);
if (!calcMatch) throw new Error("UI tax estimate calculator not found");
const TAX = { threshold: { general: 400000 }, slabs: [[300000,10],[400000,15],[500000,20],[2000000,25],[null,30]], min_tax:5000, min_tax_first:1000 };
const taxFor = (income,cat="general",first=false) => {
  const limit=TAX.threshold[cat]??TAX.threshold.general;
  if(!(income>limit)) return 0;
  let rest=income-limit,tax=0;
  for(const [band,pct] of TAX.slabs){const part=band===null?rest:Math.min(rest,band);tax+=part*pct/100;rest-=part;if(rest<=0)break;}
  return Math.max(Math.round(tax),first?TAX.min_tax_first:TAX.min_tax);
};
const extraTax = (tax,win) => win&&win.kind==="extra"&&tax>0?Math.max(Math.round(tax*win.pct/100),win.min):0;
const calcContext={TAX,taxFor,extraTax,Number,Math};
vm.createContext(calcContext);
vm.runInContext(calcMatch[0],calcContext);
const calc=calcContext.calculateTaxEstimate(800000,"general",false,5000,10000,{kind:"extra",pct:2,min:3000});
eq(calc.payable,33000,"actual browser calculator applies rebate, additional tax and tax already paid in order");
eq(calcContext.calculateTaxEstimate(800000,"general",false,0,100000,{kind:"none"}).payable,0,"browser calculator clamps overpayment to zero");
if (failed) process.exit(1);
console.log("All income tax input parsing and UI calculator checks passed.");
