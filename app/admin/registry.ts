// প্রকল্পে বিদ্যমান সব অ্যাডমিন ফাংশনের তালিকা। নতুন অ্যাডমিন ফিচার যোগ করলে এখানে একটি লাইন যোগ করলেই
// ড্যাশবোর্ড ও গ্লোবাল সার্চে চলে আসবে। শুধু আসলে-থাকা ফিচারই এখানে আছে।
export type AdminItem = { id: string; group: string; title: string; desc: string; href: string; kw: string };

export const GROUPS = [
  { key: "content", label: "চাকরি ও কনটেন্ট", icon: "📋" },
  { key: "mcq", label: "MCQ ও পরীক্ষা", icon: "📝" },
  { key: "cv", label: "CV ও ক্যারিয়ার সার্ভিস", icon: "📄" },
  { key: "ads", label: "বিজ্ঞাপন", icon: "📣" },
  { key: "site", label: "ওয়েবসাইট কনটেন্ট ও সেটিং", icon: "⚙️" },
];

export const ITEMS: AdminItem[] = [
  { id: "jobs", group: "content", title: "চাকরি ম্যানেজমেন্ট", desc: "চাকরির বিজ্ঞপ্তি যোগ, সম্পাদনা, পাবলিশ/আনপাবলিশ ও মুছা; জেলা ও ধরন (সরকারি/বেসরকারি/এনজিও/বিদেশে) এখানেই সেট হয়।", href: "/admin/content#jobs", kw: "job jobs চাকরি বিজ্ঞপ্তি নিয়োগ add new যোগ edit publish delete district জেলা category ধরন সরকারি বেসরকারি এনজিও বিদেশে" },
  { id: "featured", group: "content", title: "হোমপেজে Featured চাকরি", desc: "কোন চাকরিগুলো হোমপেজের Featured Jobs-এ আগে দেখাবে তা ঠিক করুন।", href: "/admin/site#featured", kw: "featured homepage হোমপেজ job চাকরি star তারা" },
  { id: "results", group: "content", title: "রেজাল্ট ম্যানেজমেন্ট", desc: "রিক্রুটমেন্ট/পরীক্ষার রেজাল্ট বিজ্ঞপ্তি যোগ ও সম্পাদনা।", href: "/admin/content#results", kw: "result results রেজাল্ট ফলাফল নোটিশ" },
  { id: "rcheck", group: "content", title: "রেজাল্ট চেকার (PDF রোল)", desc: "ক্যাটাগরি ও পরীক্ষা তৈরি, PDF থেকে রোল বের করা, যাচাই ও প্রকাশ।", href: "/admin/result-check", kw: "result checker roll pdf ocr রেজাল্ট ফলাফল রোল যাচাই" },
  { id: "news", group: "content", title: "নিউজ ম্যানেজমেন্ট", desc: "নিউজ পোস্ট, ফিচার্ড ছবি ও সূত্রের লিংক।", href: "/admin/content#news", kw: "news নিউজ খবর post পোস্ট image ছবি" },
  { id: "articles", group: "content", title: "আর্টিকেল ম্যানেজমেন্ট", desc: "আর্টিকেল লেখা, সম্পাদনা ও পাবলিশ।", href: "/admin/content#articles", kw: "article articles আর্টিকেল blog লেখা" },
  { id: "courses", group: "content", title: "কোর্স ও স্টাডি ম্যাটেরিয়াল", desc: "কোর্স, স্টাডি নোট ও লার্নিং ম্যাটেরিয়াল যোগ, ছবি আপলোড, ড্রাফট/পাবলিশ, Featured ও মুছা।", href: "/admin/content#courses", kw: "course courses কোর্স study note স্টাডি নোট learning material লার্নিং" },
  { id: "pageimg", group: "site", title: "পেজের হিরো ছবি", desc: "ক্যারিয়ার, রেজাল্ট, চাকরি, পরীক্ষার প্রস্তুতি, কোর্স, নিউজ ইত্যাদি পেজের ব্যানারের ছবি আপলোড/বদল/মুছা।", href: "/admin/site#pageimg", kw: "hero image banner ছবি ব্যানার page পেজ photo" },
  { id: "exams", group: "mcq", title: "পরীক্ষা (Exams)", desc: "MCQ পরীক্ষা তৈরি, প্রকাশ ও পরিচালনা।", href: "/admin/mcq#exams", kw: "mcq exam exams পরীক্ষা quiz কুইজ model test" },
  { id: "questions", group: "mcq", title: "প্রশ্ন", desc: "পরীক্ষার প্রশ্ন যোগ ও সম্পাদনা।", href: "/admin/mcq#questions", kw: "mcq question questions প্রশ্ন add import" },
  { id: "bank", group: "mcq", title: "প্রশ্নব্যাংক", desc: "প্রশ্নব্যাংকে প্রশ্ন সংরক্ষণ ও বিষয়/ক্যাটাগরি অনুযায়ী ব্যবস্থাপনা।", href: "/admin/mcq#bank", kw: "mcq question bank প্রশ্নব্যাংক category ক্যাটাগরি বিষয় subject" },
  { id: "mcqresults", group: "mcq", title: "ফলাফল ও মেধা তালিকা", desc: "পরীক্ষার্থীদের ফলাফল, মেধা তালিকা (leaderboard) ও অংশগ্রহণ।", href: "/admin/mcq#results", kw: "mcq result results ফলাফল মেধা তালিকা merit leaderboard attempts candidate পরীক্ষার্থী" },
  { id: "demos", group: "cv", title: "ডেমো গ্যালারি (CV, রিভিউ, কভার লেটার, আবেদন)", desc: "চারটি সার্ভিসের ডেমো আপলোড, ক্রম, পাবলিশ ও মুছা।", href: "/admin/demos", kw: "cv demo ডেমো gallery গ্যালারি template টেমপ্লেট cover letter কভার লেটার review রিভিউ application আবেদন upload" },
  { id: "cvprice", group: "cv", title: "CV সেবার দাম", desc: "হোমপেজে দেখানো CV সেবার দাম।", href: "/admin/site#cv", kw: "cv price দাম মূল্য service সার্ভিস" },
  { id: "adsdash", group: "ads", title: "বিজ্ঞাপন ড্যাশবোর্ড ও পরিসংখ্যান", desc: "ইমপ্রেশন, ক্লিক ও CTR; পজিশন ও বিজ্ঞাপনদাতা অনুযায়ী রিপোর্ট ও CSV।", href: "/admin/ads#dash", kw: "ads ad analytics report রিপোর্ট পরিসংখ্যান impression click ctr statistics csv" },
  { id: "ads", group: "ads", title: "বিজ্ঞাপন ও ব্যানার", desc: "ব্যানার বিজ্ঞাপন তৈরি, ছবি, পজিশন ও সময়সূচি।", href: "/admin/ads#ads", kw: "ads banner ব্যানার বিজ্ঞাপন advertisement placement position" },
  { id: "camps", group: "ads", title: "ক্যাম্পেইন", desc: "বিজ্ঞাপন ক্যাম্পেইন ও শিডিউল।", href: "/admin/ads#camps", kw: "campaign ক্যাম্পেইন schedule শিডিউল" },
  { id: "advs", group: "ads", title: "বিজ্ঞাপনদাতা", desc: "বিজ্ঞাপনদাতার তথ্য ও যোগাযোগ।", href: "/admin/ads#advs", kw: "advertiser বিজ্ঞাপনদাতা client contact" },
  { id: "adsense", group: "ads", title: "Google AdSense", desc: "AdSense চালু/বন্ধ, publisher ID ও স্লট।", href: "/admin/ads#sense", kw: "adsense google ads স্লট slot" },
  { id: "announce", group: "site", title: "উপরের ঘোষণা বার (Notice)", desc: "সাইটের একদম উপরের ঘোষণা/নোটিশ বারের লেখা ও লিংক।", href: "/admin/site#announcement", kw: "announcement notice ঘোষণা নোটিশ ticker bar" },
  { id: "hero", group: "site", title: "হোমপেজ হিরো (ব্যানার)", desc: "হোমপেজের হিরো ব্যানারের ছবি (ডেস্কটপ/মোবাইল), শিরোনাম, লেখা ও সার্চ প্লেসহোল্ডার।", href: "/admin/site#hero", kw: "hero homepage হোমপেজ banner ব্যানার headline" },
  { id: "general", group: "site", title: "সাধারণ তথ্য ও যোগাযোগ", desc: "WhatsApp নম্বর, ইমেইল, ফোন ইত্যাদি যোগাযোগের তথ্য।", href: "/admin/site#general", kw: "contact যোগাযোগ whatsapp phone ফোন email ইমেইল settings সেটিং" },
  { id: "social", group: "site", title: "সোশ্যাল মিডিয়া লিংক", desc: "Facebook, Telegram, YouTube ইত্যাদির লিংক।", href: "/admin/site#social", kw: "social facebook telegram youtube সোশ্যাল" },
  { id: "footer", group: "site", title: "ফুটার", desc: "সাইটের ফুটারের লেখা।", href: "/admin/site#footer", kw: "footer ফুটার" },
  { id: "seo", group: "site", title: "SEO ও শেয়ার প্রিভিউ", desc: "গ্লোবাল SEO টাইটেল, ডিসক্রিপশন ও শেয়ার ছবি।", href: "/admin/site#seo", kw: "seo meta share preview শেয়ার প্রিভিউ og image settings" },
  { id: "sharecache", group: "site", title: "শেয়ার প্রিভিউ ক্যাশ রিফ্রেশ", desc: "Facebook/WhatsApp-এর পুরোনো প্রিভিউ নতুন করে লোড করানোর টুল।", href: "/admin/site#sharecache", kw: "cache ক্যাশ refresh share facebook whatsapp preview" },
];
