// Deterministic name and date comparison, including Bangla-script vs English-script names.
// No AI here: every decision can be reproduced and unit-tested (see eval/test-compare.mjs).

const ZW = /[‌‍­]/g;
const isBangla = s => /[ঀ-৿]/.test(s || "");

// Honorific prefixes that are often abbreviated differently on different documents.
const LATIN_ABBR = [
  [/^(md|mohd|mohammad|mohammed|muhammad|mohammod|muhammed|mohamad|mahammad)$/, "MD"],
  [/^(mst|most|mosammat|mossammat|mosammet|mosammot|musammat)$/, "MST"],
];
const BN_ABBR = [
  [/^(মোঃ|মো:|মো\.|মো|মোহাম্মদ|মোহাম্মাদ|মুহাম্মদ|মুহাম্মাদ|মোহম্মদ)$/, "MD"],
  [/^(মোছাঃ|মোছা:|মোসাঃ|মোসা:|মোছাম্মৎ|মোসাম্মৎ|মোছাম্মত|মোসাম্মত)$/, "MST"],
];

function tokensOf(s) {
  return String(s || "").normalize("NFC").replace(ZW, "").toLowerCase()
    .replace(/[,;'"`()\-_/]+/g, " ").split(/\s+/).filter(Boolean);
}
function canonTokens(s) {
  return tokensOf(s).map(w => {
    const bare = w.replace(/\.+$/, "");
    for (const [re, rep] of (isBangla(w) ? BN_ABBR : LATIN_ABBR)) if (re.test(w) || re.test(bare)) return rep;
    return bare.replace(/\./g, "");
  }).filter(Boolean);
}

// Phonetic consonant skeleton, so "আব্দুল করিম" and "ABDUL KARIM" both become "bdl krm".
// Sounds that Bangladeshi romanisation spells inconsistently share one class: চ/ছ/শ/ষ/স = s, জ/য/z = j, ভ/v = b.
const BN_MAP = { "ক":"k","খ":"k","গ":"g","ঘ":"g","ঙ":"n","চ":"s","ছ":"s","জ":"j","ঝ":"j","ঞ":"n","ট":"t","ঠ":"t","ড":"d","ঢ":"d","ণ":"n",
  "ত":"t","থ":"t","দ":"d","ধ":"d","ন":"n","প":"p","ফ":"f","ব":"b","ভ":"b","ম":"m","য":"j","র":"r","ল":"l","শ":"s","ষ":"s","স":"s","হ":"h",
  "ড়":"r","ঢ়":"r","ৎ":"t","ং":"ng","ঋ":"r","ৃ":"r" };
function skelBangla(w) {
  // NFD splits ড় ঢ় য় into base + nukta. য় is a vowel glide (dropped); ড় ঢ় sound like r.
  const s = w.normalize("NFD").replace(/য়/g, "").replace(/[ডঢ]়/g, "R");
  let out = "";
  for (const ch of s) out += ch === "R" ? "r" : (BN_MAP[ch] || "");
  return out;
}
function skelLatin(w) {
  let s = w.toLowerCase().replace(/[^a-z]/g, "");
  s = s.replace(/kh/g, "k").replace(/gh/g, "g").replace(/ch/g, "s").replace(/jh/g, "j").replace(/th/g, "t").replace(/dh/g, "d")
    .replace(/ph/g, "f").replace(/bh/g, "b").replace(/sh/g, "s").replace(/zh/g, "j").replace(/ck/g, "k").replace(/q/g, "k")
    .replace(/x/g, "ks").replace(/z/g, "j").replace(/v/g, "b").replace(/c/g, "s");
  return s.replace(/[aeiouyw]/g, "");
}
function skeleton(name) {
  return canonTokens(name).map(t => (t === "MD" || t === "MST") ? "#" + t : (isBangla(t) ? skelBangla(t) : skelLatin(t)).replace(/(.)\1+/g, "$1"))
    .filter(Boolean).join(" ");
}

function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Compare two names. Returns {status: match|variant|mismatch|uncertain, how, detail} */
export function compareNames(a, b) {
  if (!a || !b) return { status: "missing" };
  const rawA = tokensOf(a).join(" "), rawB = tokensOf(b).join(" ");
  const ca = canonTokens(a).join(" "), cb = canonTokens(b).join(" ");
  const sameScript = isBangla(a) === isBangla(b);
  if (sameScript) {
    if (rawA.replace(/\./g, "") === rawB.replace(/\./g, "")) return { status: "match", how: "exact" };
    if (ca === cb) return { status: "variant", how: "abbreviation", detail: "শুধু সংক্ষিপ্ত রূপের পার্থক্য (যেমন MD / MOHAMMAD)" };
    if (ca.replace(/\s/g, "") === cb.replace(/\s/g, "")) return { status: "variant", how: "spacing", detail: "শুধু ফাঁকা জায়গার পার্থক্য" };
    return { status: "mismatch", how: "spelling", detail: "বানান আলাদা" };
  }
  // Different scripts (e.g. NID prints the father's name in Bangla, the SSC certificate in English).
  const sa = skeleton(a), sb = skeleton(b);
  const abbrDiff = rawA !== ca || rawB !== cb;
  if (sa === sb) return { status: abbrDiff && tokensOf(a).length !== tokensOf(b).length ? "variant" : "match", how: "cross-script" };
  const dist = lev(sa.replace(/ /g, ""), sb.replace(/ /g, ""));
  if (dist <= 1 && sa.replace(/ /g, "").length >= 4) return { status: "uncertain", how: "cross-script", detail: "বাংলা ও ইংরেজি বানান প্রায় মেলে, নিশ্চিত হতে নিজে দেখুন" };
  return { status: "mismatch", how: "cross-script", detail: "বাংলা ও ইংরেজি নাম মেলে না" };
}

const MON = { jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12 };
const BN_DIG = "০১২৩৪৫৬৭৮৯";
/** Normalise a date string to YYYY-MM-DD, or null if it can't be read unambiguously. */
export function normDate(v) {
  if (!v) return null;
  const s = String(v).replace(/[০-৯]/g, c => BN_DIG.indexOf(c)).trim().toLowerCase();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return valid(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4})$/); // DD/MM/YYYY, the Bangladeshi convention
  if (m) return valid(+m[3], +m[2], +m[1]);
  m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?[\s\-]+([a-z]{3,9})[\s\-,]+(\d{4})$/);
  if (m) { const mo = MON[m[2].slice(0, 4)] || MON[m[2].slice(0, 3)]; if (mo) return valid(+m[3], mo, +m[1]); }
  return null;
}
function valid(y, mo, d) {
  if (y < 1900 || y > new Date().getFullYear() || mo < 1 || mo > 12 || d < 1) return null;
  if (d > new Date(Date.UTC(y, mo, 0)).getUTCDate()) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
export function compareDates(a, b) {
  const x = normDate(a), y = normDate(b);
  if (!x || !y) return { status: (!a || !b) ? "missing" : "uncertain", detail: "তারিখ পরিষ্কার পড়া যায়নি" };
  if (x === y) return { status: "match" };
  const [ya, ma, da] = x.split("-"), [yb, mb, db] = y.split("-");
  const swapped = ya === yb && ma === db && da === mb;
  return { status: "mismatch", detail: swapped ? "দিন ও মাস উল্টে গেছে" : ya !== yb ? "সাল আলাদা" : "দিন বা মাস আলাদা" };
}

export const _internal = { skeleton, canonTokens, lev };
