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
  dt_lost:{"t":"Dhaka Tribune · হারানো পাসপোর্টের নিয়ম","u":"https://www.dhakatribune.com/bangladesh/420982/the-curious-case-of-600-%E2%80%98lost%E2%80%99-passports-a-day","type":"news","v":"১৪ নভেম্বর ২০২৬"},
  nbr_faq:{"t":"NBR · e-Return প্রশ্নোত্তর (২০২৬-২৭)","u":"https://nbr.gov.bd/uploads/news-scroller/FAQ_e-Return_-_2026.pdf","type":"official","v":"১৩ ডিসেম্বর ২০২৬"},
  nbr_press:{"t":"NBR · প্রেস বিজ্ঞপ্তি: e-Return ও প্রবাসী করদাতা","u":"https://nbr.gov.bd/uploads/public-notice/Press_Release_3_million_e-Return.pdf","type":"official","v":"১৩ ডিসেম্বর ২০২৬"},
  ds_fin26:{"t":"The Daily Star · অর্থ বিল পাস, করমুক্ত সীমা ৪ লাখ","u":"https://www.thedailystar.net/business/economy/news/money-whitening-provision-ends-tax-free-income-threshold-raised-4211621","type":"news","v":"১৩ ডিসেম্বর ২০২৬"},
  pwc_fa26:{"t":"PwC Bangladesh · অর্থ আইন ২০২৬: মূল পরিবর্তন","u":"https://www.pwc.com/bd/en/assets/pdfs/budget/finance-act-2026-key-amendments.pdf","type":"news","v":"১৩ ডিসেম্বর ২০২৬"},
  bdadv:{"t":"BD Advocacy · আয়করের হার ও করমুক্ত সীমা ২০২৬-২৭","u":"https://bdadvocacy.com/guides/income-tax-rates-tax-free-limit-bangladesh/","type":"news","v":"১৩ ডিসেম্বর ২০২৬"},
  unb_etin:{"t":"UNB · e-TIN অনলাইনে নেওয়ার ধাপ","u":"https://unb.com.bd/category/Bangladesh/e-tin-online-registration-process-in-bangladesh/102907","type":"news","v":"১৩ ডিসেম্বর ২০২৬"},
  dt_ereturn:{"t":"Dhaka Tribune · অনলাইনে রিটার্ন দেওয়ার ধাপ","u":"https://www.dhakatribune.com/business/366084/how-to-submit-tax-return-online-a-step-by-step","type":"news","v":"১৩ ডিসেম্বর ২০২৬"},
  bhc_guide:{"t":"বাংলাদেশ হাইকমিশন লন্ডন · ই-পাসপোর্ট ফর্ম পূরণের ধাপ","u":"https://bhclondon.org.uk/uploads/file/2024/05/76c1f75fefe25869d92f20d43bdf7429.pdf","type":"official","v":"২৪ ডিসেম্বর ২০২৬"},
  unb_renew:{"t":"UNB · প্রবাসীদের পাসপোর্ট নবায়নের ধাপ","u":"https://unb.com.bd/category/Bangladesh/bangladeshi-passport-renewal-process-for-expatriates-living-abroad/108855","type":"news","v":"২৪ ডিসেম্বর ২০২৬"},
  dhaka_board:{"t":"ঢাকা শিক্ষা বোর্ড · নাম ও বয়স সংশোধনের অনলাইন আবেদন","u":"https://dhakaeducationboard.gov.bd/index.php/site/cms/7","type":"official","v":"২৪ ডিসেম্বর ২০২৬"},
  jugantor_edu:{"t":"যুগান্তর · সনদে নাম ও জন্মতারিখ সংশোধন","u":"https://www.jugantor.com/national-others/1167719","type":"news","v":"২৪ ডিসেম্বর ২০২৬"},
  bt_fieldnid:{"t":"বাংলা ট্রিবিউন · পাবলিক পরীক্ষার সনদে জন্মতারিখ সংশোধন মাঠ পর্যায়ে","u":"https://www.banglatribune.com/960531","type":"news","v":"২৪ ডিসেম্বর ২০২৬"}
};
const KB = [
  {"id":"n1","svc":"nid_correction","scope":"all","src":"nid_portal","t":"যাদের জাতীয় পরিচয়পত্র আছে তারা NID Wing-এর অনলাইন পোর্টাল services.nidw.gov.bd-তে সংশোধন বা ডুপ্লিকেট কপির আবেদন করতে পারেন।"},
  {"id":"n1b","svc":"nid_correction","scope":"all","src":"unb_nid","t":"সংশোধনের আবেদনে নিজের NID নম্বর দিয়ে পোর্টালে অ্যাকাউন্ট খুলে লগইন, নির্ধারিত ফি পরিশোধ, তারপর তথ্য সম্পাদনা করে প্রমাণপত্র আপলোড করতে হয়।"},
  {"id":"n2","svc":"nid_correction","scope":"all","src":"unb_nid","t":"সংশোধন ফি বিকাশ, রকেটসহ মোবাইল ব্যাংকিংয়ে ঘরে বসে দেওয়া যায়। ফি দেওয়ার ৩০ মিনিট পর তথ্য সম্পাদনা শুরু করা যায়। সংশোধিত স্মার্ট কার্ড পেতে দুই মাস পর্যন্ত লাগতে পারে।"},
  {"id":"n3","svc":"nid_correction","scope":"all","src":"unb_nid","t":"নাম বা জন্ম তারিখ সংশোধনে জন্ম নিবন্ধন সনদ এবং অন্তত মাধ্যমিক (SSC) বা সমমানের পরীক্ষার সনদ লাগে।"},
  {"id":"n4","svc":"nid_correction","scope":"all","src":"tbs_nid","t":"জন্ম তারিখ সংশোধনে SSC সনদ বা জন্ম নিবন্ধনের সত্যায়িত কপি লাগে। নাম সংশোধনে ম্যাজিস্ট্রেট আদালতের হলফনামা ও পত্রিকায় বিজ্ঞপ্তি চাওয়া হতে পারে। আবেদনের পর সাক্ষাৎকার বা মাঠ পর্যায়ে যাচাই হতে পারে।"},
  {"id":"n13","svc":"nid_correction","scope":"all","src":"bdnews_ka","t":"অনলাইনে যাচাইযোগ্য SSC, JSC বা সমমানের সনদের ভিত্তিতে জন্ম তারিখ সংশোধন ('ক' শ্রেণি) এখন উপজেলা বা থানা নির্বাচন কর্মকর্তাসহ মাঠ পর্যায়ের কর্মকর্তারা নিষ্পত্তি করতে পারেন। নাম, জন্ম তারিখ বা পিতা-মাতার নাম সম্পূর্ণ বদলের আবেদন মহাপরিচালক পর্যায়ে যায়, আর একই তথ্য একবার সংশোধনের পর আবার সংশোধন করা যায় না।"},
  {"id":"n14","svc":"nid_correction","scope":"all","src":"bt_fieldnid","t":"নির্বাচন কমিশনের সিদ্ধান্ত: জেএসসি, এসএসসি বা এইচএসসি/সমমানের পাবলিক পরীক্ষার সনদে থাকা জন্মতারিখের ভিত্তিতে NID-এর জন্মতারিখ সংশোধনের আবেদন মাঠ পর্যায়ের কর্মকর্তারাই নিষ্পত্তি করতে পারবেন।"},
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
  {"id":"p8","svc":"passport","scope":"all","src":"bhc_guide","t":"ই-পাসপোর্টের অনলাইন ফর্মের ক্রম: পাসপোর্টের ধরন (সাধারণ বা অফিসিয়াল), ব্যক্তিগত তথ্য (লিঙ্গ, পেশা, মোবাইল নম্বর, জন্মের দেশ), নাগরিকত্বের ধরন, স্থায়ী ঠিকানা (বাংলাদেশের; পোস্ট কোড ও থানা ঠিকভাবে), বর্তমান ঠিকানা, আগের পাসপোর্টের তথ্য, দ্বৈত নাগরিকত্ব, NID বা ১৭ অঙ্কের জন্মনিবন্ধন নম্বর, পিতা-মাতার তথ্য, ডেলিভারি, তারপর অ্যাপয়েন্টমেন্ট ও পেমেন্ট।"},
  {"id":"p9","svc":"passport","scope":"all","src":"unb_renew","t":"অনলাইন আবেদনে পিতা-মাতার তথ্যের পর বিবাহিত হলে স্বামী বা স্ত্রীর তথ্য দিতে হয়, আর একজন জরুরি যোগাযোগের ব্যক্তির তথ্যও দিতে হয়।"},
  {"id":"x1","svc":"passport_lost","scope":"all","src":"dt_lost","t":"পাসপোর্ট হারালে, চুরি হলে বা নষ্ট হলে অনলাইনে জানাতে হয়। প্রথমবার হলে শুধু রেগুলার পুনঃইস্যুর ফি দিতে হয়।"},
  {"id":"x2","svc":"passport_lost","scope":"all","src":"ep_instr","t":"পাসপোর্ট হারিয়ে গেলে বা চুরি হলে দ্রুত নিকটস্থ থানায় জিডি করতে হয়। নতুন আবেদনের সময় পুরোনো পাসপোর্টের ফটোকপি ও জিডির কপিসহ আবেদন জমা দিতে হয় এবং মূল জিডির কপি দেখাতে হয়।"},
  {"id":"x3","svc":"passport_lost","scope":"abroad","src":"dt_lost","t":"বিদেশে পাসপোর্ট হারালে সংশ্লিষ্ট বাংলাদেশ দূতাবাস, হাইকমিশন বা মিশনে জানাতে হয়; মিশন 'Lost Circular' জারি করে পুনঃইস্যুর আবেদন প্রক্রিয়া করে।"},
  {"id":"t1","svc":"income_tax","scope":"all","src":"nbr_faq","t":"২০২৬-২৭ কর বছরে সব সাধারণ ব্যক্তি করদাতার জন্য অনলাইনে আয়কর রিটার্ন দাখিল বাধ্যতামূলক। ৬৫ বছর বা তার বেশি বয়সী, শারীরিকভাবে অক্ষম বা বিশেষ চাহিদাসম্পন্ন, বিদেশে থাকা বাংলাদেশি করদাতা এবং মৃত করদাতার আইনগত প্রতিনিধি এই শর্তের বাইরে; তারা চাইলে অনলাইনেও দিতে পারেন।"},
  {"id":"t2","svc":"income_tax","scope":"all","src":"nbr_faq","t":"রিটার্ন দিতে প্রথমে etaxnbr.gov.bd-তে e-Return সিস্টেমে নিবন্ধন করতে হয়। এর জন্য TIN এবং আপনার নিজের NID দিয়ে বায়োমেট্রিকভাবে নিবন্ধিত মোবাইল নম্বর লাগে। “I am not registered yet” চেপে TIN ও মোবাইল নম্বর দিয়ে Verify করলে ৬ ডিজিটের OTP আসে; তা দিয়ে পাসওয়ার্ড সেট করলে নিবন্ধন সম্পন্ন হয়।"},
  {"id":"t3","svc":"income_tax","scope":"all","src":"nbr_faq","t":"মোবাইল নম্বরটি আপনার NID-তে নিবন্ধিত কি না *16001# ডায়াল করে NID-র শেষ ৪ ডিজিট দিয়ে যাচাই করা যায়। অনলাইনে রিটার্ন জমার সময় কোনো ডকুমেন্ট আপলোড করতে হয় না; জমা দেওয়ার সঙ্গে সঙ্গে প্রাপ্তিস্বীকারপত্র ও ট্যাক্স সার্টিফিকেট পাওয়া যায়।"},
  {"id":"t4","svc":"income_tax","scope":"all","src":"nbr_faq","t":"অনলাইন রিটার্ন সাতটি ধাপে জমা দিতে হয়: Assessment, Income, Rebate, Expenditure, Asset & liabilities, Tax & payment এবং Return view। প্রযোজ্য কর e-Return-এর Pay Now থেকে বিকাশ, রকেট, নগদ, ইন্টারনেট ব্যাংকিং বা কার্ডে দেওয়া যায়।"},
  {"id":"t5","svc":"income_tax","scope":"all","src":"nbr_faq","t":"আয়কর রিটার্ন জমার শেষ তারিখ ও অতিরিক্ত কর: ২০২৬-২৭ কর বছরে সাধারণ ব্যক্তি করদাতা ৩০ জুন ২০২৭ পর্যন্ত রিটার্ন দিতে পারেন, তবে কখন দিচ্ছেন তার ওপর কর বদলায়। ১ জুলাই–৩০ সেপ্টেম্বর: নীট প্রদেয় করের ৫% রেয়াত (সর্বোচ্চ ২৫,০০০ টাকা)। ১ অক্টোবর–৩১ ডিসেম্বর: কোনো রেয়াত বা অতিরিক্ত কর নেই। ১ জানুয়ারি–৩১ মার্চ: নীট করের ২% অতিরিক্ত কর (সর্বনিম্ন ৩,০০০ টাকা)। ১ এপ্রিল–৩০ জুন: ৫% অতিরিক্ত কর (সর্বনিম্ন ৫,০০০ টাকা)।"},
  {"id":"t6","svc":"income_tax","scope":"all","src":"nbr_faq","t":"অনলাইনে জমা দেওয়া রিটার্নে ভুল থাকলে জমার ১৮০ দিনের মধ্যে অনলাইনে সংশোধিত রিটার্ন দিতে হয়, এবং সংশোধিত রিটার্ন একবারই দেওয়া যায়। e-Return নিয়ে সমস্যায় NBR কল সেন্টার ০৯৬৪৩ ৭১৭১৭১ (ছুটির দিন বাদে সকাল ৯টা থেকে বিকাল ৫টা)।"},
  {"id":"t7","svc":"income_tax","scope":"all","src":"nbr_faq","t":"e-Return সিস্টেমে নিবন্ধন সংক্রান্ত সমস্যায় অনলাইনে রিটার্ন দিতে না পারলে যৌক্তিক কারণ দেখিয়ে সংশ্লিষ্ট উপ কর কমিশনারের কাছে আবেদন করতে হয়। অতিরিক্ত বা যুগ্ম কর কমিশনার অনুমোদন দিলে কাগজে (পেপার) রিটার্ন দেওয়া যায়।"},
  {"id":"t8","svc":"income_tax","scope":"abroad","src":"nbr_press","t":"বিদেশে থাকা বাংলাদেশি করদাতার জন্য অনলাইনে রিটার্ন দেওয়া বাধ্যতামূলক নয়। তবে পাসপোর্ট নম্বর, NID নম্বর, ই-মেইল ঠিকানা ইত্যাদি তথ্য ereturn@etaxnbr.gov.bd ঠিকানায় ই-মেইলে জানালে আবেদনকারীর ই-মেইলে OTP ও নিবন্ধনের লিংক পাঠানো হয়, যা দিয়ে প্রবাসী করদাতাও e-Return-এ নিবন্ধন করে অনলাইনে রিটার্ন দিতে পারেন।"},
  {"id":"t9","svc":"income_tax","scope":"all","src":"unb_etin","t":"নতুন TIN (e-TIN) NBR-এর অনলাইন TIN নিবন্ধন সেবা থেকে ঘরে বসে নেওয়া যায়: ইউজার আইডি, পাসওয়ার্ড, সিকিউরিটি প্রশ্ন, মোবাইল নম্বর ও ই-মেইল দিয়ে অ্যাকাউন্ট খুলে মোবাইলে আসা কোড দিয়ে সক্রিয় করে “TIN registration” থেকে আবেদন করতে হয়।"},
  {"id":"t10","svc":"income_tax","scope":"all","src":"dt_ereturn","t":"TIN থাকলে আয় করযোগ্য সীমার নিচে হলেও প্রতি বছর রিটার্ন দিতে হয়; একে শূন্য রিটার্ন (zero return) বলা হয়।"},
  {"id":"t11","svc":"income_tax","scope":"all","src":"ds_fin26","t":"অর্থ আইন ২০২৬ অনুযায়ী সাধারণ করদাতার করমুক্ত আয়সীমা ২০২৬-২৭ ও ২০২৭-২৮ কর বছরে ৪ লাখ টাকা, ২০২৮-২৯ ও ২০২৯-৩০-এ ৪ লাখ ৫০ হাজার এবং ২০৩০-৩১-এ ৫ লাখ টাকা।"},
  {"id":"t12","svc":"income_tax","scope":"all","src":"pwc_fa26","t":"করমুক্ত সীমার পর আয়ের প্রথম ৩ লাখ টাকায় ১০%, পরের ৪ লাখে ১৫%, পরের ৫ লাখে ২০%, পরের ২০ লাখে ২৫% এবং বাকি আয়ে ৩০% আয়কর।"},
  {"id":"t13","svc":"income_tax","scope":"all","src":"bdadv","t":"আয় করমুক্ত সীমার বেশি হলে ন্যূনতম কর সারা দেশে ৫,০০০ টাকা; প্রথমবার করদাতার জন্য ১,০০০ টাকা। মহিলা ও ৬৫ বছর বা বেশি বয়সীদের করমুক্ত সীমা ৪,৫০,০০০, প্রতিবন্ধী ও তৃতীয় লিঙ্গের করদাতার ৫,২৫,০০০, যুদ্ধাহত গেজেটভুক্ত মুক্তিযোদ্ধা ও জুলাই যোদ্ধার ৫,৫০,০০০ টাকা।"},
  {"id":"e1","svc":"edu_correction","scope":"all","src":"dhaka_board","t":"ঢাকা শিক্ষা বোর্ডে SSC ও HSC সনদের নাম ও বয়স (জন্ম তারিখ) সংশোধনের আবেদন শিক্ষা প্রতিষ্ঠানের মাধ্যমে করতে হয়: স্কুল বা কলেজ বোর্ডের অনলাইন সেবায় নিজেদের EIIN দিয়ে লগইন করে আবেদন জমা দেয়। সংশোধনের পর নতুন (ফ্রেশ) ডকুমেন্ট তোলার আবেদন আলাদাভাবে করতে হয়।"},
  {"id":"e2","svc":"edu_correction","scope":"all","src":"jugantor_edu","t":"সনদে নাম বা জন্মতারিখ সংশোধনের আবেদন করতে হয় যে শিক্ষা বোর্ডের অধীনে পরীক্ষা দিয়েছেন সেখানে। আগে বোর্ডের নিয়ম, সংশোধনের ধরন অনুযায়ী ফি, জমার পদ্ধতি ও কাগজপত্র জেনে নিতে হয়। প্রয়োজনে হলফনামা ও পত্রিকায় বিজ্ঞপ্তি লাগতে পারে; বিজ্ঞপ্তিতে সনদের নাম, বাবা-মায়ের নাম, শাখা, পরীক্ষার সাল, কেন্দ্র, রোল, বোর্ড, জন্মতারিখ এবং কোন তথ্য সংশোধন চান তা থাকে।"},
  {"id":"e3","svc":"edu_correction","scope":"all","src":"jugantor_edu","t":"বোর্ডে সংশোধনের আবেদনে যা লাগতে পারে: ফি পরিশোধের রসিদ, পত্রিকার বিজ্ঞপ্তির কাটিং (প্রকাশ করলে), সনদের ফটোকপি, শিক্ষা প্রতিষ্ঠান প্রধানের সত্যায়িত ছবি ও প্রত্যয়নপত্র, সংশোধনের পক্ষে গ্রহণযোগ্য প্রমাণপত্র এবং প্রয়োজনে হলফনামার মূল কপি। বোর্ড কাগজ যাচাই করে, কখনো শুনানিতে ডাকে (প্রতিষ্ঠানের প্রতিনিধিকেও ডাকা হতে পারে), তারপর সিদ্ধান্ত দেয়।"}
];
const FEES = {"48":{"5":{"regular":4025,"express":6325,"super":8625},"10":{"regular":5750,"express":8050,"super":10350}},"64":{"5":{"regular":6325,"express":8625,"super":12075},"10":{"regular":8050,"express":10350,"super":13800}}}; // BDT incl. 15% VAT, inside Bangladesh (official e-passport portal)
const FEES_USD = {"general":{"48":{"5":{"regular":100,"express":150},"10":{"regular":125,"express":175}},"64":{"5":{"regular":150,"express":200},"10":{"regular":175,"express":225}}},"labour_student":{"48":{"5":{"regular":30,"express":45},"10":{"regular":50,"express":75}},"64":{"5":{"regular":150,"express":200},"10":{"regular":175,"express":225}}}}; // USD, applications through Bangladesh missions
const TAX = {"note":"Individual income tax, tax year 2026-27 (income year 1 Jul 2025 - 30 Jun 2026). Filing windows: NBR e-Return FAQ. Threshold, slabs, minimum tax: Finance Act 2026 reporting. Review every July; the app stops quoting this block after valid_until.","valid_until":"2027-06-30","threshold":{"general":400000,"women_senior":450000,"disabled":525000,"fighter":550000},"slabs":[[300000,10],[400000,15],[500000,20],[2000000,25],[null,30]],"min_tax":5000,"min_tax_first":1000,"windows":[{"from":"2026-07-01","to":"2026-09-30","kind":"rebate","pct":5,"cap":25000},{"from":"2026-10-01","to":"2026-12-31","kind":"none"},{"from":"2027-01-01","to":"2027-03-31","kind":"extra","pct":2,"min":3000},{"from":"2027-04-01","to":"2027-06-30","kind":"extra","pct":5,"min":5000}]}; // individual income tax, tax year 2026-27 (NBR e-Return FAQ + Finance Act 2026 reporting)
/* KB:END */
const DEL = {regular:"রেগুলার",express:"এক্সপ্রেস",super:"সুপার এক্সপ্রেস"};
const SVC = {
  nid_correction:{name:"NID তথ্য সংশোধন",portal:"https://services.nidw.gov.bd",portalName:"services.nidw.gov.bd"},
  nid_lost:{name:"হারানো NID পুনরায় পাওয়া",portal:"https://services.nidw.gov.bd",portalName:"services.nidw.gov.bd"},
  passport:{name:"ই-পাসপোর্ট (নতুন / নবায়ন)",portal:"https://www.epassport.gov.bd",portalName:"epassport.gov.bd"},
  passport_lost:{name:"হারানো পাসপোর্ট",portal:"https://www.epassport.gov.bd",portalName:"epassport.gov.bd"},
  income_tax:{name:"আয়কর (TIN ও রিটার্ন)",portal:"https://etaxnbr.gov.bd",portalName:"etaxnbr.gov.bd"},
  edu_correction:{name:"SSC/HSC সনদে নাম বা জন্ম তারিখ সংশোধন (শিক্ষা বোর্ড)",portal:"https://dhakaeducationboard.gov.bd",portalName:"শিক্ষা বোর্ডের ওয়েবসাইট"}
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
  ssc:"ssc",correction:"সংশোধন",songshodhon:"সংশোধন",bhul:"সংশোধন",vul:"সংশোধন",hotline:"হটলাইন",help:"হটলাইন",
  tax:"আয়কর",income:"আয়কর",itax:"আয়কর",ayokor:"আয়কর",ritarn:"রিটার্ন",return:"রিটার্ন",riturn:"রিটার্ন",tin:"tin",etin:"tin",
  deadline:"তারিখ",date:"তারিখ",last:"শেষ",slab:"আয়কর",rebate:"রেয়াত",penalty:"অতিরিক্ত"};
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


/* ---------------- Income tax, tax year 2026-27 (numbers come from the generated TAX block) ---------------- */
const MONTHS_BN = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
const bnDateIso = iso => { const [y,m,d] = iso.split("-").map(Number); return `${bn(d)} ${MONTHS_BN[m-1]} ${bn(y)}`; };
const todayDhaka = () => new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Dhaka"});
/** Estimated tax on a taxable income (BDT): slabs after the tax-free limit, then the minimum tax. No exemptions or rebates are applied. */
function taxFor(income, cat="general", first=false){
  if(!Number.isFinite(income) || income < 0) throw new TypeError("income must be a finite non-negative number");
  const safeCat = Object.hasOwn(TAX.threshold, cat) ? cat : "general";
  const limit = TAX.threshold[safeCat];
  if(!(income>limit)) return 0;
  let rest = income-limit, tax = 0;
  for(const [band,pct] of TAX.slabs){ const part = band===null ? rest : Math.min(rest,band); tax += part*pct/100; rest -= part; if(rest<=0) break; }
  return Math.max(Math.round(tax), first ? TAX.min_tax_first : TAX.min_tax);
}
/** Which filing window applies on a date (YYYY-MM-DD, Bangladesh time) and how long the extra-tax-free period lasts. */
function taxStatus(iso=todayDhaka()){
  const W = TAX.windows, free = W.find(w=>w.kind==="none");
  if(iso > TAX.valid_until) return {state:"expired"};
  if(iso < W[0].from) return {state:"before", opens:W[0].from};
  const win = W.find(w=>iso>=w.from && iso<=w.to);
  const days = Math.round((Date.parse(free.to)-Date.parse(iso))/864e5);
  return {state:"open", win, freeEnd:free.to, daysToFreeEnd:days};
}
/** Extra tax for filing in an "extra" window, on top of tax already worked out (0 when there is no tax to pay). */
function extraTax(tax, win){ return win && win.kind==="extra" && tax>0 ? Math.max(Math.round(tax*win.pct/100), win.min) : 0; }
export function taxEstimate(income, cat="general", firstTime=false, personalRebate=0, taxPaid=0, win=null){
  const baseTax=taxFor(income,cat,firstTime);
  const rebate=Math.min(baseTax,Math.max(0,Number.isFinite(personalRebate)?personalRebate:0));
  const afterPersonalRebate=Math.max(0,baseTax-rebate);
  const filingRebate=win?.kind==="rebate"?Math.min(Math.round(afterPersonalRebate*win.pct/100),win.cap):0;
  const netTax=Math.max(0,afterPersonalRebate-filingRebate);
  const additionalTax=extraTax(netTax,win);
  const paid=Math.max(0,Number.isFinite(taxPaid)?taxPaid:0);
  return {baseTax,personalRebate:rebate,filingRebate,netTax,additionalTax,taxPaid:paid,payable:Math.max(0,netTax+additionalTax-paid)};
}

export { VERIFIED, SRC, KB, FEES, FEES_USD, TAX, DEL, SVC, retrieve, tokens, bn, taka, bnDateIso, todayDhaka, taxFor, taxStatus, extraTax };
