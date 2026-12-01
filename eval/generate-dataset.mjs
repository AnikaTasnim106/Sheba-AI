// Generates the synthetic evaluation set: NID + SSC certificate photo pairs of FICTIONAL people, with known
// (injected) mismatches and varied photo quality. Every image is watermarked "SAMPLE · NOT A REAL DOCUMENT",
// uses an invented education board and all-zero ID/roll numbers, and carries no government emblem.
//
// Usage (from eval/):  npm install   then   node generate-dataset.mjs [--n 40] [--seed 2026]
// Output: dataset/images/*.jpg and dataset/manifest.json (the ground truth).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg("--n", 40), SEED = +arg("--seed", 2026);
const OUT = path.join(here, "dataset"), IMG = path.join(OUT, "images");
fs.mkdirSync(IMG, { recursive: true });

// ---------- seeded randomness, so the same seed always gives the same dataset ----------
let st = SEED >>> 0;
const rnd = () => { st = (st + 0x6D2B79F5) >>> 0; let t = st; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

// ---------- fictional name parts (Bangla, English) ----------
const F_GIVEN = [["রহিমা","RAHIMA"],["ফাতেমা","FATEMA"],["নাসরিন","NASRIN"],["শারমিন","SHARMIN"],["তাসলিমা","TASLIMA"],["রোকসানা","ROKSANA"],["সাবিনা","SABINA"],["মরিয়ম","MORIOM"],["সুমাইয়া","SUMAIYA"],["তানজিলা","TANZILA"],["নুসরাত","NUSRAT"],["জান্নাতুল","JANNATUL"]];
const F_SUR = [["খাতুন","KHATUN"],["আক্তার","AKTER"],["বেগম","BEGUM"],["ইসলাম","ISLAM"],["জাহান","JAHAN"],["ফেরদৌস","FERDOUS"]];
const M_GIVEN = [["কামরুল","KAMRUL"],["রফিকুল","RAFIQUL"],["মাহমুদুল","MAHMUDUL"],["আরিফুল","ARIFUL"],["শফিকুল","SHAFIQUL"],["নাজমুল","NAZMUL"],["তানভীর","TANVIR"],["সাকিব","SAKIB"],["রাশেদ","RASHED"],["ইমরান","IMRAN"],["জাহিদ","ZAHID"],["মেহেদী","MEHEDI"]];
const M_SUR = [["হাসান","HASAN"],["ইসলাম","ISLAM"],["হোসেন","HOSSAIN"],["আলম","ALAM"],["রহমান","RAHMAN"],["উদ্দিন","UDDIN"],["আহমেদ","AHMED"],["মিয়া","MIA"]];
const FATHERS = [["আব্দুল করিম","ABDUL KARIM"],["মোঃ আব্দুর রহমান","MD. ABDUR RAHMAN"],["নুরুল আমিন","NURUL AMIN"],["আব্দুল মালেক","ABDUL MALEK"],["জয়নাল আবেদীন","JOYNAL ABEDIN"],["সিরাজুল ইসলাম","SIRAJUL ISLAM"],["মোঃ হারুনুর রশিদ","MD. HARUNUR RASHID"],["আবুল কালাম","ABUL KALAM"],["মোস্তফা কামাল","MOSTOFA KAMAL"],["আনোয়ার হোসেন","ANOWAR HOSSAIN"],["শহিদুল ইসলাম","SHAHIDUL ISLAM"],["দেলোয়ার হোসেন","DELOWAR HOSSAIN"]];
const MOTHERS = [["সালেহা বেগম","SALEHA BEGUM"],["রাশিদা খাতুন","RASHIDA KHATUN"],["মমতাজ বেগম","MOMTAZ BEGUM"],["আছিয়া খাতুন","ASIA KHATUN"],["নাজমা আক্তার","NAZMA AKTER"],["হাসিনা বেগম","HASINA BEGUM"],["শাহানাজ পারভীন","SHAHANAZ PARVIN"],["রোকেয়া বেগম","ROKEYA BEGUM"],["ফিরোজা বেগম","FEROZA BEGUM"],["কোহিনূর বেগম","KOHINUR BEGUM"],["মাহমুদা খাতুন","MAHMUDA KHATUN"],["জাহানারা বেগম","JAHANARA BEGUM"]];

// One-letter English misspellings of the kind people ask to correct on their NID.
function misspell(en) {
  const toks = en.split(" "), i = int(0, toks.length - 1), w = toks[i];
  const rules = [[/I/, "E"], [/U/, "O"], [/A(?=[^A]*$)/, "E"], [/S/, "SS"], [/E/, "I"], [/O/, "U"]];
  for (const [re, rep] of rules.sort(() => rnd() - .5)) if (re.test(w)) { toks[i] = w.replace(re, rep); if (toks[i] !== w) return toks.join(" "); }
  toks[i] = w + "A"; return toks.join(" ");
}
const MON_S = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MON_L = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

// ---------- the test plan: which mismatch each pair carries ----------
const KINDS = ["none","none","none","dob","dob","name_en","father","mother","variant","multi"];
const plan = Array.from({ length: N }, (_, i) => ({ kind: KINDS[i % KINDS.length], tier: i % 5 === 4 ? "hard" : i % 5 === 1 || i % 5 === 3 ? "mild" : "clean" }));
// rotate so tiers and kinds are not locked together
for (let i = 0; i < plan.length; i++) plan[i].tier = ["clean","mild","clean","mild","hard"][(i + Math.floor(i / KINDS.length)) % 5];

function person(kind) {
  const male = kind === "variant" ? true : rnd() < .5;
  const [gb, ge] = pick(male ? M_GIVEN : F_GIVEN), [sb, se] = pick(male ? M_SUR : F_SUR);
  let name_bn = `${gb} ${sb}`, name_en = `${ge} ${se}`;
  const y = int(1975, 2006), m = int(1, 12), d = int(1, daysIn(y, m));
  const [fb, fe] = pick(FATHERS), [mb, me] = pick(MOTHERS);
  return { male, name_bn, name_en, father_bn: fb, father_en: fe, mother_bn: mb, mother_en: me, dob: iso(y, m, d), y, m, d };
}
function shiftDob(p) {
  const opts = [];
  if (p.d <= 12 && p.d !== p.m) opts.push(["swap", iso(p.y, p.d, p.m)]);
  opts.push(["year", iso(p.y + pick([-1, 1]), p.m, Math.min(p.d, daysIn(p.y + 1, p.m), daysIn(p.y - 1, p.m)))]);
  const nd = p.d + pick([-9, -3, -1, 1, 2, 9]); if (nd >= 1 && nd <= daysIn(p.y, p.m)) opts.push(["day", iso(p.y, p.m, nd)]);
  return pick(opts);
}

function buildCase(i, { kind, tier }) {
  const p = person(kind);
  // The SSC certificate holds the correct values; the NID carries the injected error (that is what citizens correct).
  const ssc = { name_en: p.name_en, father: p.father_en, mother: p.mother_en, dob: p.dob };
  const nid = { name_en: p.name_en, name_bn: p.name_bn, father: p.father_bn, mother: p.mother_bn, dob: p.dob };
  const expected = { name_en: "match", father: "match", mother: "match", dob: "match" };
  const injected = [];
  const wrongDob = () => { const [how, v] = shiftDob(p); nid.dob = v; expected.dob = "mismatch"; injected.push({ field: "dob", how }); };
  const wrongName = () => { nid.name_en = misspell(p.name_en); expected.name_en = "mismatch"; injected.push({ field: "name_en", how: "spelling" }); };
  if (kind === "dob") wrongDob();
  if (kind === "name_en") wrongName();
  if (kind === "multi") { wrongDob(); wrongName(); }
  if (kind === "father") { let o; do o = pick(FATHERS); while (o[1] === p.father_en); nid.father = o[0]; expected.father = "mismatch"; injected.push({ field: "father", how: "different_name" }); }
  if (kind === "mother") { let o; do o = pick(MOTHERS); while (o[1] === p.mother_en); nid.mother = o[0]; expected.mother = "mismatch"; injected.push({ field: "mother", how: "different_name" }); }
  if (kind === "variant") { nid.name_en = "MD. " + p.name_en; ssc.name_en = "MOHAMMAD " + p.name_en; expected.name_en = "variant"; injected.push({ field: "name_en", how: "abbreviation_only" }); }
  const examYear = Math.min(+p.dob.slice(0, 4) + 16, 2025);
  const degrade = { nid: tier === "hard" && rnd() < .35 ? "hard" : tier === "mild" && rnd() < .5 ? "mild" : "clean", ssc: tier };
  return { id: `p${String(i + 1).padStart(2, "0")}`, kind, tier, male: p.male, examYear, nid, ssc, expected, injected, degrade,
    nidStyle: pick(["smart", "paper"]), sscStyle: pick(["prose", "table"]), font: pick(["hind", "serif"]) };
}

// ---------- HTML templates ----------
const b64 = f => fs.readFileSync(path.join(here, "node_modules/@fontsource", f)).toString("base64");
const FONT_CSS = `
@font-face{font-family:Hind;font-weight:400;src:url(data:font/woff2;base64,${b64("hind-siliguri/files/hind-siliguri-bengali-400-normal.woff2")})}
@font-face{font-family:Hind;font-weight:600;src:url(data:font/woff2;base64,${b64("hind-siliguri/files/hind-siliguri-bengali-600-normal.woff2")})}
@font-face{font-family:HindL;font-weight:400;src:url(data:font/woff2;base64,${b64("hind-siliguri/files/hind-siliguri-latin-400-normal.woff2")})}
@font-face{font-family:HindL;font-weight:600;src:url(data:font/woff2;base64,${b64("hind-siliguri/files/hind-siliguri-latin-600-normal.woff2")})}
@font-face{font-family:Serif;font-weight:400;src:url(data:font/woff2;base64,${b64("noto-serif-bengali/files/noto-serif-bengali-bengali-400-normal.woff2")})}
@font-face{font-family:Serif;font-weight:700;src:url(data:font/woff2;base64,${b64("noto-serif-bengali/files/noto-serif-bengali-bengali-700-normal.woff2")})}`;
const fmtShort = v => { const [y, m, d] = v.split("-"); return `${+d} ${MON_S[+m - 1]} ${y}`; };
const fmtLong = v => { const [y, m, d] = v.split("-"); return `${+d} ${MON_L[+m - 1]} ${y}`; };
const fmtNum = v => { const [y, m, d] = v.split("-"); return `${d}-${m}-${y}`; };
const WM = `<div class="wm">নমুনা · SAMPLE · NOT A REAL DOCUMENT</div>`;

function nidHtml(c) {
  const f = c.nid;
  if (c.nidStyle === "smart") return `<div class="doc nid smart">
    <div class="h1">জাতীয় পরিচয়পত্র · নমুনা</div><div class="h2">NATIONAL ID CARD · DEMO SAMPLE</div>
    <div class="body"><div class="photo">ছবি<br>(নমুনা)</div>
    <table><tr><td class="l">নাম</td><td class="v">${f.name_bn}</td></tr><tr><td class="l">Name</td><td class="v">${f.name_en}</td></tr>
    <tr><td class="l">পিতা</td><td class="v">${f.father}</td></tr><tr><td class="l">মাতা</td><td class="v">${f.mother}</td></tr>
    <tr><td class="l">Date of Birth</td><td class="v">${fmtShort(f.dob)}</td></tr></table></div>
    <div class="idno">ID NO: 000 000 0000</div>${WM}</div>`;
  return `<div class="doc nid paper"><div class="band">গণপ্রজাতন্ত্রী নমুনা সরকার<br><small>জাতীয় পরিচয়পত্র · SAMPLE</small></div>
    <div class="body"><div class="photo">ছবি</div><div class="lines">
    <div>নাম: <b>${f.name_bn}</b></div><div>Name: <b>${f.name_en}</b></div><div>পিতা: <b>${f.father}</b></div>
    <div>মাতা: <b>${f.mother}</b></div><div>Date of Birth: <b>${fmtShort(f.dob)}</b></div><div class="idno">NID No. 0000000000</div></div></div>${WM}</div>`;
}
function sscHtml(c) {
  const f = c.ssc, pr = c.male ? "His" : "Her", so = c.male ? "son" : "daughter";
  if (c.sscStyle === "prose") return `<div class="doc ssc prose"><div class="board">নমুনা শিক্ষা বোর্ড</div><div class="sub">SAMPLE EDUCATION BOARD · DEMO</div>
    <div class="sub">SECONDARY SCHOOL CERTIFICATE EXAMINATION, ${c.examYear}</div>
    <p>This is to certify that <b>${f.name_en}</b></p><p>Father's Name: <b>${f.father}</b> &nbsp; Mother's Name: <b>${f.mother}</b></p>
    <p>of Sample High School, Roll No. 000000, duly passed the Secondary School Certificate Examination in the Science group and secured GPA <b>4.${int(10, 99)}</b> on a scale of 5.00.</p>
    <p>${pr} date of birth is <b>${fmtLong(f.dob)}</b>.</p>${WM}</div>`;
  return `<div class="doc ssc table"><div class="board">নমুনা মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড</div><div class="sub">SAMPLE BOARD OF INTERMEDIATE AND SECONDARY EDUCATION</div>
    <div class="sub">ACADEMIC TRANSCRIPT · SECONDARY SCHOOL CERTIFICATE ${c.examYear}</div>
    <table><tr><td>Name of Student</td><td>: <b>${f.name_en}</b></td></tr><tr><td>Father's Name</td><td>: <b>${f.father}</b></td></tr>
    <tr><td>Mother's Name</td><td>: <b>${f.mother}</b></td></tr><tr><td>Date of Birth</td><td>: <b>${fmtNum(f.dob)}</b></td></tr>
    <tr><td>Roll No.</td><td>: 000000</td></tr><tr><td>Group</td><td>: ${pick(["Science", "Business Studies", "Humanities"])}</td></tr></table>
    <div class="foot">This is a ${so} of the persons named above. Sample transcript for testing only.</div>${WM}</div>`;
}
function page(inner, c, deg) {
  const rot = deg === "clean" ? (rnd() - .5) * 3 : deg === "mild" ? (rnd() - .5) * 9 : (rnd() - .5) * 14;
  const blur = deg === "clean" ? 0 : deg === "mild" ? .3 + rnd() * .5 : 1.3 + rnd() * .9;
  const contrast = deg === "hard" ? .55 + rnd() * .15 : deg === "mild" ? .85 + rnd() * .1 : 1;
  const bright = deg === "hard" ? pick([.7, 1.15]) : 1;
  const glare = deg === "hard" && rnd() < .6;
  const crop = deg === "hard" && rnd() < .35;
  const bg = pick(["#C9C2B6", "#8A7F72", "#B7C4C8", "#D8D2C4", "#6E6A63"]);
  const font = c.font === "serif" ? "Serif,HindL,serif" : "Hind,HindL,sans-serif";
  const css = `${FONT_CSS}
  html,body{margin:0;width:1200px;height:800px;overflow:hidden;background:${bg}}
  .stage{width:1200px;height:800px;display:grid;place-items:center;filter:blur(${blur.toFixed(2)}px) contrast(${contrast.toFixed(2)}) brightness(${bright})}
  .doc{position:relative;overflow:hidden;font-family:${font};color:#222;transform:rotate(${rot.toFixed(2)}deg) ${crop ? "translate(240px,170px)" : ""};box-shadow:0 12px 30px rgba(0,0,0,.35)}
  .wm{position:absolute;left:-40px;top:45%;transform:rotate(-18deg);font:600 46px ${font};color:rgba(200,40,40,.18);white-space:nowrap;pointer-events:none}
  .nid{width:860px;height:540px;border-radius:26px;padding:34px 40px;box-sizing:border-box}
  .smart{background:linear-gradient(135deg,#EAF3EF,#F6F1E4)}.smart .h1{font-size:34px;font-weight:600;color:#155C46}.smart .h2{font:600 20px HindL;color:#155C46;letter-spacing:.06em}
  .nid .body{display:flex;gap:34px;margin-top:26px}.nid .photo{width:170px;height:210px;background:#cfd8d4;border-radius:10px;display:grid;place-items:center;text-align:center;color:#556}
  .smart table{font-size:25px;border-collapse:collapse}.smart td{padding:2px 14px 2px 0}.smart .l{color:#556;font-size:21px}
  .idno{margin-top:22px;font:600 24px HindL;color:#155C46}
  .paper{background:#FBFBF7;border-radius:8px;padding:0}.paper .band{background:#2E7D4F;color:#fff;font-size:26px;font-weight:600;padding:14px 30px;line-height:1.25}
  .paper .body{padding:10px 34px}.paper .lines{font-size:24px;line-height:1.75}.paper .idno{font-size:20px;color:#333}
  .ssc{width:980px;min-height:620px;background:#FBF8EE;border:10px double #8A6A2E;padding:36px 50px;box-sizing:border-box;text-align:center}
  .ssc .board{font-size:34px;font-weight:700;color:#4A3510}.ssc .sub{font:600 19px HindL;letter-spacing:.05em;color:#6A4E18;margin-top:6px}
  .ssc p{font:400 24px HindL;margin:14px 0}.ssc b{font-weight:600}
  .ssc table{margin:22px auto 0;font:400 24px HindL;text-align:left;border-collapse:collapse}.ssc td{padding:4px 12px}
  .ssc .foot{font:400 16px HindL;color:#777;margin-top:18px}
  .glare{position:absolute;left:${int(200, 800)}px;top:${int(150, 550)}px;width:${int(260, 420)}px;height:${int(160, 260)}px;border-radius:50%;
    background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,.55),transparent);pointer-events:none}`;
  return { html: `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="stage">${inner}</div>${glare ? '<div class="glare"></div>' : ""}`,
    applied: { rotation_deg: +rot.toFixed(1), blur_px: +blur.toFixed(2), contrast: +contrast.toFixed(2), brightness: bright, glare, cropped: crop } };
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}); // first time: npx playwright install chromium
const pg = await browser.newPage({ viewport: { width: 1200, height: 800 } });
const cases = [];
for (let i = 0; i < N; i++) {
  const c = buildCase(i, plan[i]);
  const files = {};
  for (const which of ["nid", "ssc"]) {
    const { html, applied } = page(which === "nid" ? nidHtml(c) : sscHtml(c), c, c.degrade[which]);
    await pg.setContent(html); await pg.evaluate(() => document.fonts.ready);
    const quality = c.degrade[which] === "hard" ? 45 : c.degrade[which] === "mild" ? 70 : 88;
    const file = `${c.id}-${which}.jpg`;
    await pg.screenshot({ path: path.join(IMG, file), type: "jpeg", quality });
    files[which] = { file, quality_tier: c.degrade[which], jpeg_quality: quality, ...applied };
  }
  cases.push({ id: c.id, kind: c.kind, tier: c.tier, injected: c.injected, expected: c.expected,
    truth: { nid: c.nid, ssc: c.ssc }, images: files, layout: { nid: c.nidStyle, ssc: c.sscStyle, font: c.font } });
  process.stdout.write(".");
}
await browser.close();
const manifest = { generated: new Date().toISOString().slice(0, 10), seed: SEED, n: N,
  note: "Synthetic, fictional people. Truth = the values rendered into each image. expected = what a correct system should report per field.",
  cases };
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 1));
const count = k => cases.filter(c => c.kind === k).length;
console.log(`\n${N} pairs written to eval/dataset/. kinds: ${[...new Set(cases.map(c => c.kind))].map(k => `${k}=${count(k)}`).join(", ")}; tiers: ${["clean","mild","hard"].map(t => `${t}=${cases.filter(c => c.tier === t).length}`).join(", ")}`);
