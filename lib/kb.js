// Knowledge base (generated block below), fee tables and BM25 retrieval. Shared logic with the frontend.
/* KB:BEGIN generated from kb/knowledge-base.json by scripts/sync-kb.mjs, do not edit by hand */
const VERIFIED = "১ ডিসেম্বর ২০২৬";
const SRC = {
  ep_fees:{"t":"ই-পাসপোর্ট পোর্টাল · ফি ও পরিশোধ","u":"https://www.epassport.gov.bd/instructions/passport-fees","type":"official","v":"১ ডিসেম্বর ২০২৬"},
  ep_instr:{"t":"ই-পাসপোর্ট পোর্টাল · আবেদনের নির্দেশাবলী","u":"https://www.epassport.gov.bd/instructions/instructions","type":"official","v":"১ ডিসেম্বর ২০২৬"},
  nid_portal:{"t":"NID Wing · অনলাইন সেবা পোর্টাল","u":"https://services.nidw.gov.bd/nid-pub/","type":"official","v":"১ ডিসেম্বর ২০২৬"},
  nid_fees:{"t":"NID Wing · অফিসিয়াল ফি ক্যালকুলেটর","u":"https://services.nidw.gov.bd/nid-pub/fees","type":"official","v":"১ ডিসেম্বর ২০২৬"},
  nidw_dup:{"t":"NID Wing · ডুপ্লিকেট কার্ড","u":"https://nidw.gov.bd/IssuanceDuplicateNID.php","type":"official","v":"১ ডিসেম্বর ২০২৬"},
  bcg_dubai:{"t":"বাংলাদেশ কনস্যুলেট দুবাই · NID","u":"https://bcgdubai.gov.bd/?p=1061","type":"official","v":"১৪ নভেম্বর ২০২৬"},
  bdnews_ka:{"t":"bdnews24 · জন্ম তারিখ সংশোধন মাঠ অফিসে","u":"https://bdnews24.com/bangladesh/c08c51b8d3d6","type":"news","v":"১ ডিসেম্বর ২০২৬"},
  unb_nid:{"t":"UNB · NID সংশোধন প্রক্রিয়া","u":"https://unb.com.bd/category/Lifestyle/bangladesh-smart-national-id-card-correction-process-payments-and-necessary-documents/85744","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  tbs_nid:{"t":"TBS · NID সংশোধনের ভোগান্তি","u":"https://www.tbsnews.net/features/panorama/never-ending-nightmare-nid-corrections-bangladesh-1099006","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  palo_45:{"t":"Prothom Alo · ৪৫ দিনে নিষ্পত্তির নির্দেশ","u":"https://en.prothomalo.com/bangladesh/3r56fv59jr","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  unb_broker:{"t":"UNB · NID দালাল আটক","u":"https://unb.com.bd/news/tag/61715","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  dt_nid:{"t":"Dhaka Tribune · সংশোধন আবেদন প্রক্রিয়া","u":"https://www.dhakatribune.com/bangladesh/385651/nearly-350-000-nids-pending-correction","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  tbs_gd:{"t":"TBS · হারানো NID-তে জিডি লাগবে না","u":"https://www.tbsnews.net/bangladesh/now-no-need-file-gd-if-nid-lost-ec-1229221","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  unb_police:{"t":"UNB · পুলিশ ভেরিফিকেশন ছাড়া ই-পাসপোর্ট","u":"https://unb.com.bd/category/Bangladesh/getting-e-passport-without-police-verification-in-bangladesh-documents-fees-and-online-application-process/154686","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  dt_lost:{"t":"Dhaka Tribune · হারানো পাসপোর্টের নিয়ম","u":"https://www.dhakatribune.com/bangladesh/420982/the-curious-case-of-600-%E2%80%98lost%E2%80%99-passports-a-day","type":"news","v":"১৪ নভেম্বর ২০২৬"}
};
const KB = [
  {"id":"n1","svc":"nid_correction","scope":"all","src":"nid_portal","t":"যাদের জাতীয় পরিচয়পত্র আছে তারা NID Wing-এর অনলাইন পোর্টাল services.nidw.gov.bd-তে সংশোধন বা ডুপ্লিকেট কপির আবেদন করতে পারেন।"},
  {"id":"n1b","svc":"nid_correction","scope":"all","src":"unb_nid","t":"সংশোধনের আবেদনে নিজের NID নম্বর দিয়ে পোর্টালে অ্যাকাউন্ট খুলে লগইন, নির্ধারিত ফি পরিশোধ, তারপর তথ্য সম্পাদনা করে প্রমাণপত্র আপলোড করতে হয়।"},
  {"id":"n2","svc":"nid_correction","scope":"all","src":"unb_nid","t":"সংশোধন ফি বিকাশ, রকেটসহ মোবাইল ব্যাংকিংয়ে ঘরে বসে দেওয়া যায়। ফি দেওয়ার ৩০ মিনিট পর তথ্য সম্পাদনা শুরু করা যায়। সংশোধিত স্মার্ট কার্ড পেতে দুই মাস পর্যন্ত লাগতে পারে।"},
  {"id":"n3","svc":"nid_correction","scope":"all","src":"unb_nid","t":"নাম বা জন্ম তারিখ সংশোধনে জন্ম নিবন্ধন সনদ এবং অন্তত মাধ্যমিক (SSC) বা সমমানের পরীক্ষার সনদ লাগে।"},
  {"id":"n4","svc":"nid_correction","scope":"all","src":"tbs_nid","t":"জন্ম তারিখ সংশোধনে SSC সনদ বা জন্ম নিবন্ধনের সত্যায়িত কপি লাগে। নাম সংশোধনে ম্যাজিস্ট্রেট আদালতের হলফনামা ও পত্রিকায় বিজ্ঞপ্তি চাওয়া হতে পারে। আবেদনের পর সাক্ষাৎকার বা মাঠ পর্যায়ে যাচাই হতে পারে।"},
  {"id":"n13","svc":"nid_correction","scope":"all","src":"bdnews_ka","t":"অনলাইনে যাচাইযোগ্য SSC, JSC বা সমমানের সনদের ভিত্তিতে জন্ম তারিখ সংশোধন ('ক' শ্রেণি) এখন উপজেলা বা থানা নির্বাচন কর্মকর্তাসহ মাঠ পর্যায়ের কর্মকর্তারা নিষ্পত্তি করতে পারেন। নাম, জন্ম তারিখ বা পিতা-মাতার নাম সম্পূর্ণ বদলের আবেদন মহাপরিচালক পর্যায়ে যায়, আর একই তথ্য একবার সংশোধনের পর আবার সংশোধন করা যায় না।"},
  {"id":"n5","svc":"nid_correction","scope":"all","src":"palo_45","t":"নির্বাচন কমিশন যেকোনো ধরনের NID সংশোধন আবেদন ৪৫ দিনের মধ্যে নিষ্পত্তি করার নির্দেশ দিয়েছে।"},
  {"id":"n6","svc":"nid_correction","scope":"all","src":"unb_nid","t":"ঠিকানা সংশোধনে বাড়ির দলিল, ইউটিলিটি বিল, ভাড়ার চুক্তি বা ভাড়ার রসিদের সত্যায়িত কপি লাগে। বিবাহিতদের স্বামী বা স্ত্রীর NID ও বিয়ের সনদের সত্যায়িত কপি লাগে।"},
  {"id":"n7","svc":"nid_correction","scope":"all","src":"nid_fees","t":"NID বিষয়ে তথ্যের জন্য হেল্পলাইন ১০৫ ও +৮৮ ০১৭০৮-৫০১২৬১, ই-মেইল info@nidw.gov.bd; রবিবার থেকে বৃহস্পতিবার সকাল ৯টা থেকে বিকাল ৫টা।"},
  {"id":"n8","svc":"nid_correction","scope":"all","src":"nid_fees","t":"সংশোধন বা রিইস্যুর ফি নির্ভর করে আবেদনের ধরন (জাতীয় পরিচয়পত্র সংশোধন, অন্যান্য তথ্য সংশোধন, দুটোই, বা রিইস্যু) ও বিতরণের ধরনের ওপর; সঠিক অঙ্ক NID Wing-এর অফিসিয়াল ফি ক্যালকুলেটরে হিসাব করা যায়।"},
  {"id":"n9","svc":"nid_correction","scope":"all","src":"tbs_nid","t":"দালাল ও মধ্যস্বত্বভোগীরা দ্রুত কাজের কথা বলে নির্ধারিত ফির অনেক বেশি টাকা নেয়; নির্বাচন অফিসের কম্পিউটার অপারেটর বাড়তি সার্ভিস ফি চাওয়ার ঘটনাও ঘটেছে।"},
  {"id":"n10","svc":"nid_correction","scope":"all","src":"unb_broker","t":"নির্বাচন কমিশন ভবনে NID সংশোধনের জন্য এক আবেদনকারীর কাছ থেকে ১ লাখ ৫ হাজার টাকা নেওয়ার অভিযোগে একজন দালাল আটক হয়েছিল।"},
  {"id":"n11","svc":"nid_correction","scope":"abroad","src":"dt_nid","t":"NID সংশোধনের সব আবেদন অনলাইনে গ্রহণ করে সংশ্লিষ্ট উপজেলা বা থানা নির্বাচন অফিস প্রক্রিয়া করে, কিছু ক্ষেত্রে নির্বাচন কমিশনের NID উইং।"},
  {"id":"n12","svc":"nid_correction","scope":"abroad","src":"bcg_dubai","t":"বিদেশে মিশনের মাধ্যমে NID নিবন্ধনে services.nidw.gov.bd/nid-pub-এ অনলাইন আবেদন, তারপর নির্ধারিত দিনে কনস্যুলেটে আঙুলের ছাপ, চোখের মণি, ছবি ও স্বাক্ষর দিতে হয়; যাচাই করে দেশের সংশ্লিষ্ট উপজেলা নির্বাচন অফিস। ফি ফেরতযোগ্য নয়।"},
  {"id":"l1","svc":"nid_lost","scope":"all","src":"tbs_gd","t":"NID হারালে এখন আর থানায় জিডি করতে হয় না; ফি দিয়ে অনলাইনে আবার আবেদন করলেই হয়। নির্বাচন কমিশন ৪ সেপ্টেম্বর ২০২৫-এ এই সিদ্ধান্ত নেয়।"},
  {"id":"l2","svc":"nid_lost","scope":"all","src":"nidw_dup","t":"কার্ড হারালে বা নষ্ট হলে নির্ধারিত পদ্ধতিতে আবেদন ও ফি পরিশোধ করে নির্বাচন কমিশনের কাছ থেকে নতুন কার্ড পাওয়া যায়।"},
  {"id":"l3","svc":"nid_lost","scope":"all","src":"nid_portal","t":"নিবন্ধিত নাগরিক services.nidw.gov.bd-তে অ্যাকাউন্ট রেজিস্টার করে ডাউনলোড অপশন থেকে জাতীয় পরিচয়পত্রের কপি সংগ্রহ করতে পারেন।"},
  {"id":"l4","svc":"nid_lost","scope":"all","src":"nid_fees","t":"রিইস্যু ফি আবেদনের ধরন ও বিতরণের ধরন অনুযায়ী NID Wing-এর অফিসিয়াল ফি ক্যালকুলেটরে দেখা যায়।"},
  {"id":"p1","svc":"passport","scope":"all","src":"ep_instr","t":"ই-পাসপোর্টের আবেদন epassport.gov.bd-তে অনলাইনে পূরণ করতে হয় এবং বর্তমান ঠিকানার পাসপোর্ট অফিসে বা বিদেশে বাংলাদেশ মিশনে জমা দিতে হয়। কোনো কাগজপত্র বা ছবি সত্যায়ন করতে হয় না।"},
  {"id":"p1b","svc":"passport","scope":"all","src":"ep_instr","t":"আবেদন NID বা অনলাইন জন্ম নিবন্ধন সনদ (ইংরেজি) অনুযায়ী পূরণ করতে হয়: ১৮ বছরের কম হলে জন্ম নিবন্ধন সনদ, ১৮–২০ বছর হলে NID বা জন্ম নিবন্ধন, ২০ বছরের বেশি হলে NID আবশ্যক (বিদেশের মিশনে জন্ম নিবন্ধনও গ্রহণযোগ্য)। পাসপোর্ট রিইস্যুতে মূল পুরোনো পাসপোর্ট দেখাতে হয়।"},
  {"id":"p2","svc":"passport","scope":"bd","src":"ep_fees","t":"দেশে ই-পাসপোর্ট ফি (১৫% ভ্যাটসহ): ৪৮ পৃষ্ঠা ৫ বছর রেগুলার ৪,০২৫, এক্সপ্রেস ৬,৩২৫, সুপার এক্সপ্রেস ৮,৬২৫ টাকা; ৪৮ পৃষ্ঠা ১০ বছর ৫,৭৫০ / ৮,০৫০ / ১০,৩৫০; ৬৪ পৃষ্ঠা ৫ বছর ৬,৩২৫ / ৮,৬২৫ / ১২,০৭৫; ৬৪ পৃষ্ঠা ১০ বছর ৮,০৫০ / ১০,৩৫০ / ১৩,৮০০ টাকা।"},
  {"id":"p3","svc":"passport","scope":"bd","src":"ep_fees","t":"বায়োমেট্রিক দেওয়ার দিন থেকে ডেলিভারি: রেগুলার ১৫ কর্মদিবস (২১ দিন), এক্সপ্রেস ৭ কর্মদিবস (১০ দিন), সুপার এক্সপ্রেস ২ কর্মদিবস। ফি অনলাইনে এ-চালান, DGePay বা ShurjoPay দিয়ে (কার্ড, বিকাশ, নগদ, রকেট ইত্যাদি) অথবা ব্যাংকে এ-চালানে দেওয়া যায়।"},
  {"id":"p4","svc":"passport","scope":"bd","src":"unb_police","t":"ই-পাসপোর্টে এখন পুলিশ ভেরিফিকেশন লাগে না। জমা দিতে লাগে পূরণ করা অনলাইন আবেদনের প্রিন্ট কপি ও ফি পরিশোধের রসিদ।"},
  {"id":"p5","svc":"passport","scope":"all","src":"ep_instr","t":"৬ বছরের কম বয়সী আবেদনকারীর জন্য ল্যাবে প্রিন্ট করা ধূসর ব্যাকগ্রাউন্ডের ৩আর (3R) সাইজের ছবি জমা দিতে হয়।"},
  {"id":"p6","svc":"passport","scope":"abroad","src":"ep_fees","t":"বিদেশের বাংলাদেশ মিশন থেকে সাধারণ আবেদনকারীর ফি: ৪৮ পৃষ্ঠা ৫ বছর রেগুলার ১০০, এক্সপ্রেস ১৫০ মার্কিন ডলার; ৪৮ পৃষ্ঠা ১০ বছর ১২৫ / ১৭৫; ৬৪ পৃষ্ঠা ৫ বছর ১৫০ / ২০০; ৬৪ পৃষ্ঠা ১০ বছর ১৭৫ / ২২৫ ডলার। শ্রমিক ও ছাত্রদের জন্য ৪৮ পৃষ্ঠা ৫ বছর রেগুলার ৩০, এক্সপ্রেস ৪৫ ডলার; ৪৮ পৃষ্ঠা ১০ বছর ৫০ / ৭৫ ডলার।"},
  {"id":"p7","svc":"passport","scope":"abroad","src":"ep_fees","t":"মিশন থেকে আবেদনের ফি তালিকায় শুধু রেগুলার ও এক্সপ্রেস ডেলিভারি আছে; সুপার এক্সপ্রেস দেশের ভেতরের আবেদনের জন্য।"},
  {"id":"x1","svc":"passport_lost","scope":"all","src":"dt_lost","t":"পাসপোর্ট হারালে, চুরি হলে বা নষ্ট হলে অনলাইনে জানাতে হয়। প্রথমবার হলে শুধু রেগুলার পুনঃইস্যুর ফি দিতে হয়।"},
  {"id":"x2","svc":"passport_lost","scope":"all","src":"ep_instr","t":"পাসপোর্ট হারিয়ে গেলে বা চুরি হলে দ্রুত নিকটস্থ থানায় জিডি করতে হয়। নতুন আবেদনের সময় পুরোনো পাসপোর্টের ফটোকপি ও জিডির কপিসহ আবেদন জমা দিতে হয় এবং মূল জিডির কপি দেখাতে হয়।"},
  {"id":"x3","svc":"passport_lost","scope":"abroad","src":"dt_lost","t":"বিদেশে পাসপোর্ট হারালে সংশ্লিষ্ট বাংলাদেশ দূতাবাস, হাইকমিশন বা মিশনে জানাতে হয়; মিশন 'Lost Circular' জারি করে পুনঃইস্যুর আবেদন প্রক্রিয়া করে।"}
];
const FEES = {"48":{"5":{"regular":4025,"express":6325,"super":8625},"10":{"regular":5750,"express":8050,"super":10350}},"64":{"5":{"regular":6325,"express":8625,"super":12075},"10":{"regular":8050,"express":10350,"super":13800}}}; // BDT incl. 15% VAT, inside Bangladesh (official e-passport portal)
const FEES_USD = {"general":{"48":{"5":{"regular":100,"express":150},"10":{"regular":125,"express":175}},"64":{"5":{"regular":150,"express":200},"10":{"regular":175,"express":225}}},"labour_student":{"48":{"5":{"regular":30,"express":45},"10":{"regular":50,"express":75}},"64":{"5":{"regular":150,"express":200},"10":{"regular":175,"express":225}}}}; // USD, applications through Bangladesh missions
/* KB:END */
const DEL = {regular:"রেগুলার",express:"এক্সপ্রেস",super:"সুপার এক্সপ্রেস"};
const SVC = {
  nid_correction:{name:"NID তথ্য সংশোধন",portal:"https://services.nidw.gov.bd",portalName:"services.nidw.gov.bd"},
  nid_lost:{name:"হারানো NID পুনরায় পাওয়া",portal:"https://services.nidw.gov.bd",portalName:"services.nidw.gov.bd"},
  passport:{name:"ই-পাসপোর্ট (নতুন / নবায়ন)",portal:"https://www.epassport.gov.bd",portalName:"epassport.gov.bd"},
  passport_lost:{name:"হারানো পাসপোর্ট",portal:"https://www.epassport.gov.bd",portalName:"epassport.gov.bd"}
};

/* ---------------- Helpers ---------------- */
const BN = "০১২৩৪৫৬৭৮৯";
const bn = n => String(n).replace(/\d/g,d=>BN[d]);
const taka = n => "৳" + bn(n.toLocaleString("en-IN"));
const asciiDigits = s => s.replace(/[০-৯]/g,c=>BN.indexOf(c));
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));


/* Banglish → Bangla canonical tokens for retrieval */
const SYN = {jonmo:"জন্ম",jonmotarikh:"জন্ম",tarikh:"তারিখ",dob:"জন্ম",birth:"জন্ম",nam:"নাম",naam:"নাম",name:"নাম",
  passport:"পাসপোর্ট",pasport:"পাসপোর্ট",nid:"nid",voter:"nid",harano:"হারালে",hariye:"হারালে",haray:"হারালে",lost:"হারালে",
  fee:"ফি",fi:"ফি",taka:"ফি",cost:"ফি",khoroch:"ফি",dam:"ফি",bidesh:"বিদেশ",abroad:"বিদেশ",probashi:"বিদেশ",
  renew:"নবায়ন",notun:"নতুন",new:"নতুন",time:"সময়",somoy:"সময়",din:"কর্মদিবস",days:"কর্মদিবস",police:"পুলিশ",
  document:"সনদ",documents:"সনদ",kagoj:"সনদ",lagbe:"লাগে",lage:"লাগে",thikana:"ঠিকানা",address:"ঠিকানা",
  express:"এক্সপ্রেস",regular:"রেগুলার",super:"সুপার",chobi:"ছবি",photo:"ছবি",dalal:"দালাল",broker:"দালাল",gd:"জিডি",
  ssc:"ssc",correction:"সংশোধন",songshodhon:"সংশোধন",bhul:"সংশোধন",vul:"সংশোধন",hotline:"হটলাইন",help:"হটলাইন"};
const STOP = new Set(["কি","কী","কিভাবে","করব","করতে","আমার","আমি","আর","ও","এর","হয়","the","a","to","is","korte","ki","kivabe","amar","ami","er","e","hobe"]);
function tokens(s){
  return asciiDigits(s.toLowerCase()).split(/[^a-z0-9ঀ-৿]+/).filter(Boolean)
    .map(w=>SYN[w]||w).filter(w=>!STOP.has(w)&&w.length>1);
}
/* BM25 over the knowledge base */
const DOCS = KB.map(c=>({c,tk:tokens(c.t+" "+(SVC[c.svc]?.name||""))}));
const AVG = DOCS.reduce((a,d)=>a+d.tk.length,0)/DOCS.length;
const DF = {}; DOCS.forEach(d=>new Set(d.tk).forEach(w=>DF[w]=(DF[w]||0)+1));
function retrieve(query, svc, loc, k=4){
  const q = tokens(query); const N = DOCS.length;
  return DOCS.map(d=>{
    let s=0;
    for(const w of new Set(q)){
      const f = d.tk.filter(x=>x===w||(x.length>3&&x.startsWith(w))).length; if(!f) continue;
      const idf = Math.log(1+(N-(DF[w]||0)+.5)/((DF[w]||0)+.5));
      s += idf*(f*2.2)/(f+1.2*(.25+.75*d.tk.length/AVG));
    }
    if(svc && d.c.svc===svc) s += 2.5;            // service filter boost
    if(svc && d.c.svc!==svc) s *= .2;
    if(loc==="abroad" && d.c.scope==="bd") s *= .3; // scope filter
    if(loc==="bd" && d.c.scope==="abroad") s *= .3;
    return {c:d.c,s};
  }).filter(x=>x.s>0.4).sort((a,b)=>b.s-a.s).slice(0,k);
}


export { VERIFIED, SRC, KB, FEES, FEES_USD, DEL, SVC, retrieve, tokens, bn, taka };
