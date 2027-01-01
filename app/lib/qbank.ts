// ৪টি বিষয়, ৫১টি মূল টপিক, নিয়মভিত্তিক শ্রেণিবিন্যাস ও ডুপ্লিকেট শনাক্তকরণ
// প্রতিটি সারি: টপিক | কীওয়ার্ড (; দিয়ে আলাদা)
const T = (s: string) => s.trim().split("\n").map((l) => { const [name, k = ""] = l.split("|"); return { name, keys: k.split(";").filter(Boolean) }; });
export const TAXONOMY: Record<string, { name: string; keys: string[] }[]> = {
  "বাংলা": T(`ধ্বনি, বর্ণ ও শব্দ|ধ্বনি;বর্ণ;স্বরবর্ণ;ব্যঞ্জন;তৎসম;তদ্ভব;দেশি শব্দ;বিদেশি শব্দ
সন্ধি ও সমাস|সন্ধি;সমাস;দ্বন্দ্ব;বহুব্রীহি;তৎপুরুষ;কর্মধারয়;অব্যয়ীভাব;দ্বিগু;ব্যাসবাক্য
পদ, লিঙ্গ, বচন ও পুরুষ|কোন পদ;বিশেষ্য;বিশেষণ;সর্বনাম;অব্যয় পদ;লিঙ্গ;বচন
কারক ও বিভক্তি|কারক;বিভক্তি;অধিকরণ;অপাদান;করণে;কর্মে;সম্প্রদান
উপসর্গ, প্রত্যয় ও শব্দ গঠন|উপসর্গ;প্রত্যয়;ধাতু;প্রকৃতি;শব্দ গঠন;অনুসর্গ
ক্রিয়া, কাল ও বাক্য প্রকরণ|ক্রিয়া;কোন কাল;বাক্য;বাচ্য;উক্তি;যতিচিহ্ন
বাক্য শুদ্ধি ও বানান|শুদ্ধ;অশুদ্ধ;বানান;ণ-ত্ব;ষ-ত্ব
সমার্থক, বিপরীত শব্দ ও পারিভাষিক শব্দ|সমার্থক;প্রতিশব্দ;বিপরীত;পারিভাষিক;পরিভাষা
বাগধারা ও এক কথায় প্রকাশ|বাগধারা;বাগ্‌ধারা;এক কথায়
প্রবাদ-প্রবচন|প্রবাদ;প্রবচন
প্রাচীন, মধ্যযুগ ও আধুনিক যুগ|চর্যাপদ;মধ্যযুগ;প্রাচীন যুগ;আধুনিক যুগ;মঙ্গলকাব্য;শ্রীকৃষ্ণকীর্তন;বৈষ্ণব
কবি, কবিতা ও কাব্যগ্রন্থ|কবিতা;কাব্যগ্রন্থ;কাব্য;মহাকাব্য
উপন্যাস, ছোটগল্প ও নাটক|উপন্যাস;ছোটগল্প;গল্পগ্রন্থ;নাটক;প্রহসন
সাহিত্যিক পরিচিতি, ছদ্মনাম, উপাধি ও উল্লেখযোগ্য রচনা|ছদ্মনাম;উপাধি;সাহিত্যিক;রচয়িতা;আত্মজীবনী;কার রচনা
সাহিত্য পুরস্কার, পত্র-পত্রিকা ও সাময়িকী|সাহিত্য পুরস্কার;পত্রিকা;সাময়িকী;সম্পাদক`),
  "English": T(`Parts of Speech|parts of speech;noun;pronoun;adjective;adverb;conjunction;interjection
Tense|tense
Right Form of Verbs and Subject-Verb Agreement|right form;correct form of;subject-verb;participle
Voice and Narration|passive;active voice;voice;narration;indirect speech;direct speech;reported
Article|article;determiner
Preposition|preposition
Sentence Structure, Phrase and Clause|clause;complex sentence;compound sentence;simple sentence;kind of phrase
Transformation and Conditional Sentences|transform;conditional;if i ;if he ;had i 
Sentence Correction|correct sentence;sentence is correct;incorrect;error
Degree of Comparison|comparative;superlative;positive degree;degree
Synonyms and Antonyms|synonym;antonym;similar meaning;opposite
Idioms, Phrases and Proverbs|idiom;proverb;phrase means;meaning of the phrase
Literary Ages and Movements|romantic period;victorian;elizabethan;renaissance;literary age;movement
Writers, Poets and Playwrights|who wrote;poet;playwright;novelist;dramatist;author
Literary Works, Novels, Poems and Characters|novel;poem;character;tragedy;shakespeare;written by
Literary Terms and Awards|simile;metaphor;sonnet;elegy;nobel;booker;literary term;personification`),
  "Nursing Technical": T(`Fundamentals of Nursing and Nursing Procedures|nursing process;vital sign;bed making;catheter;injection;sterili;hand wash;position;নার্সিং প্রসেস;pulse;blood pressure;enema;nasogastric
Medical-Surgical Nursing|diabetes;hypertension;surgery;postoperative;transfusion;fracture;renal;cardiac;cancer;leukemia;anemia;cirrhosis;asthma;stroke
Anatomy, Physiology and Pathology|anatomy;physiology;patholog;organ;gland;nerve;muscle;bone;hormone;cell;অঙ্গ;গ্রন্থি;হাড়
Pharmacology|drug;dose;pharmac;antibiotic;antidote;side effect;adverse effect;analgesic;diuretic;ওষুধ
Maternal, Obstetric and Reproductive Health Nursing|pregnan;labour;labor;placenta;antenatal;postpartum;eclampsia;fetal;uterus;contracept;গর্ভ;প্রসব
Child Health and Pediatric Nursing|child;infant;newborn;neonat;pediatric;apgar;milestone;breastfeed;শিশু;নবজাতক
Community Health and Public Health Nursing|community;public health;immunization;vaccine;epidemi;sanitation;incidence;prevalence;টিকা
Mental Health and Psychiatric Nursing|psychiat;schizophren;depress;anxiety;delusion;hallucination;mental health;bipolar
Emergency, Critical Care and First Aid Nursing|first aid;emergency;cpr;shock;burn;triage;icu;ventilator;poisoning;cardiac arrest
Nursing Management, Education, Research, Ethics and Professional Practice|management;leadership;research;ethic;sampling;nightingale;nursing council;consent;statistic`),
  "General Knowledge": T(`বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ ও জাতীয় বিষয়াবলি|মুক্তিযুদ্ধ;ভাষা আন্দোলন;বঙ্গভঙ্গ;জাতীয় সংগীত;জাতীয় পতাকা;১৯৭১;১৯৫২;মুজিবনগর
সংবিধান, সরকারব্যবস্থা ও রাজনীতি|সংবিধান;অনুচ্ছেদ;সংসদ;রাষ্ট্রপতি;প্রধানমন্ত্রী;মন্ত্রণালয়
বাংলাদেশের ভূগোল, পরিবেশ ও প্রাকৃতিক সম্পদ|বাংলাদেশের নদী;জেলা;গ্যাসক্ষেত্র;সুন্দরবন;পাহাড়;দ্বীপ;হাওর
বাংলাদেশের অর্থনীতি, বাজেট ও উন্নয়ন|বাজেট;জিডিপি;অর্থনীতি;রপ্তানি;রেমিট্যান্স;পদ্মা সেতু
বাংলাদেশের সাম্প্রতিক বিষয়াবলি|বাংলাদেশে সম্প্রতি;বাংলাদেশের সাম্প্রতিক
আন্তর্জাতিক ইতিহাস, সভ্যতা ও ভূগোল|সভ্যতা;বিশ্বযুদ্ধ;মহাদেশ;মহাসাগর;মরুভূমি;প্রণালী
আন্তর্জাতিক সংস্থা ও সংগঠন|জাতিসংঘ;সদর দপ্তর;বিশ্বব্যাংক;ইউনিসেফ;ন্যাটো;সার্ক;আসিয়ান
আন্তর্জাতিক রাজনীতি ও কূটনীতি|কূটনীতি;চুক্তি;পররাষ্ট্রনীতি;সম্মেলন
দেশ, রাজধানী, মুদ্রা ও গুরুত্বপূর্ণ স্থান|রাজধানী;মুদ্রা;কোন দেশে অবস্থিত
আন্তর্জাতিক সাম্প্রতিক বিষয়াবলি|সাম্প্রতিক আন্তর্জাতিক;বিশ্বে সম্প্রতি
সাধারণ বিজ্ঞান|বিজ্ঞান;ভিটামিন;আলো;শব্দের গতি;রাসায়নিক;গ্রহ;পরমাণু
তথ্য ও যোগাযোগ প্রযুক্তি (ICT)|কম্পিউটার;computer;ইন্টারনেট;সফটওয়্যার;হার্ডওয়্যার;cpu;ram`),
};
export const SUBJECTS = Object.keys(TAXONOMY);
export const norm = (s: string) => (s || "").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
const has = (text: string, key: string) => /^[a-z]/.test(key)
  ? new RegExp(`(^|[^a-z])${key}${key.length <= 4 ? "(s?)([^a-z]|$)" : ""}`).test(text) : text.includes(key);

export type Cls = { subject: string; topic: string; confidence: "high" | "medium" | "low" };
export function classify(question: string, options: string[], subject = "", topic = ""): Cls {
  const sub = SUBJECTS.find((s) => norm(s) === norm(subject)) || (/বাংলা (ব্যাকরণ|সাহিত্য)/.test(subject) ? "বাংলা" : /english|ইংরেজি/i.test(subject) ? "English" : "");
  for (const s of sub ? [sub] : SUBJECTS) {
    const hit = topic && TAXONOMY[s].find((t) => norm(t.name) === norm(topic));
    if (hit) return { subject: s, topic: hit.name, confidence: "high" };
  }
  const q = ` ${question.toLowerCase()} `, o = options.join(" ").toLowerCase(), hint = topic.toLowerCase();
  const scores: { s: string; t: string; n: number }[] = [];
  for (const s of sub ? [sub] : SUBJECTS) for (const t of TAXONOMY[s]) {
    let n = 0;
    for (const k of t.keys) n += (has(q, k) ? 2 : has(o, k) ? 0.5 : 0) + (hint && has(hint, k) ? 3 : 0);
    if (n) scores.push({ s, t: t.name, n });
  }
  scores.sort((a, b) => b.n - a.n);
  const [x, y] = scores;
  if (!x) return { subject: sub, topic: "", confidence: "low" };
  const clear = x.n >= 2 && x.n >= 2 * (y?.n || 0);
  // ফাইলে অচেনা টপিক বা বিষয় না থাকলে শুধু একটি দুর্বল মিল যথেষ্ট নয়
  const strong = clear && (!!sub || x.n >= 4);
  return { subject: x.s, topic: x.t, confidence: strong ? "high" : x.n >= 2 ? "medium" : "low" };
}

export type Old = { id: number; question: string; option_a: string; option_b: string; option_c: string; option_d: string; subject: string | null; topic: string | null };
const grams = (s: string) => { const x = norm(s), g = new Set<string>(); for (let i = 0; i < x.length - 2; i++) g.add(x.slice(i, i + 3)); if (!g.size) g.add(x); return g; };
const quoted = (s: string) => (s.match(/‘[^’]+’/g) || []).map((t) => t.normalize("NFC")).join("|");
/** ০–১০০ সাদৃশ্য; ৭৫ বা বেশি হলে সম্ভাব্য ডুপ্লিকেট। বাংলা–ইংরেজি অনুবাদ ধরতে পারে না। */
export function dupIndex(list: Old[]) {
  const items: { o: Old; g: Set<string> }[] = [], inv = new Map<string, number[]>();
  const add = (o: Old) => { const g = grams(o.question), i = items.push({ o, g }) - 1; g.forEach((k) => { const a = inv.get(k); if (a) a.push(i); else inv.set(k, [i]); }); };
  list.forEach(add);
  const opts = (o: Old) => [o.option_a, o.option_b, o.option_c, o.option_d].map(norm);
  const find = (n: Old): { old: Old; score: number } | null => {
    const g = grams(n.question), shared = new Map<number, number>();
    g.forEach((k) => inv.get(k)?.forEach((i) => shared.set(i, (shared.get(i) || 0) + 1)));
    let best: { old: Old; score: number } | null = null;
    shared.forEach((c, i) => {
      const e = items[i], sim = c / (g.size + e.g.size - c);
      if (sim < 0.55) return;
      // উদ্ধৃতির ভেতরের শব্দ আলাদা হলে (যেমন ‘নাক’ আর ‘গায়ক’) আলাদা প্রশ্ন
      const x = quoted(n.question), y = quoted(e.o.question);
      if (x && y && x !== y) return;
      const b = opts(e.o), same = opts(n).filter((x) => b.includes(x)).length / 4;
      const score = Math.round((sim === 1 ? 1 : sim * 0.75 + same * 0.25) * 100);
      if (score >= 75 && score > (best?.score || 0)) best = { old: e.o, score };
    });
    return best;
  };
  return { find, add };
}
