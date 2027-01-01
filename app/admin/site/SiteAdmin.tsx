"use client";
import { useEffect, useState } from "react";
import { sbUrl, sbKey } from "../../lib/supabase";
import { DEFAULTS } from "../../lib/settings";

type FieldDef = { k: string; l: string; area?: boolean; hint?: string; select?: [string, string][]; img?: boolean };
const ONOFF: [string, string][] = [["yes", "চালু"], ["no", "বন্ধ"]];
const GROUPS: { key: string; title: string; note?: string; fields: FieldDef[] }[] = [
  { key: "mcq_stats", title: "MCQ পাতার পরিসংখ্যান", note: "এখানে লেখা সংখ্যাই MCQ পাতায় দেখাবে, নিজে থেকে বদলাবে না। বন্ধ করলে সেটি দেখাবে না। সংখ্যা ফাঁকা থাকলে — দেখাবে।", fields: [
    { k: "q_on", l: "মোট প্রশ্ন: দেখাবে?", select: ONOFF }, { k: "q", l: "মোট প্রশ্ন: সংখ্যা" },
    { k: "t_on", l: "মোট টপিক: দেখাবে?", select: ONOFF }, { k: "t", l: "মোট টপিক: সংখ্যা" },
    { k: "e_on", l: "মোট পরীক্ষার্থী: দেখাবে?", select: ONOFF }, { k: "e", l: "মোট পরীক্ষার্থী: সংখ্যা" },
  ] },
  { key: "announcement", title: "উপরের ঘোষণা বার", note: "সাইটের একদম উপরের পাতলা বারের লেখা।", fields: [
    { k: "visible", l: "কী দেখাবে", select: [["auto", "স্বয়ংক্রিয় (চাকরির সংখ্যা)"], ["yes", "আমার লেখা ঘোষণা"], ["no", "কিছুই না"]] },
    { k: "text", l: "ঘোষণার লেখা", hint: "উপরে 'আমার লেখা ঘোষণা' বাছলে এটা দেখাবে" },
    { k: "link", l: "লিংক (ঐচ্ছিক)", hint: "https:// দিয়ে শুরু অথবা /jobs এর মতো" },
  ] },
  { key: "hero", title: "হোমপেজের মূল অংশ (হিরো)", fields: [
    { k: "pill", l: "ছোট ট্যাগলাইন" }, { k: "headline", l: "প্রধান শিরোনাম" }, { k: "highlight", l: "হলুদ রঙের অংশ" },
    { k: "subline", l: "শিরোনামের নিচের লাইন" }, { k: "placeholder", l: "সার্চ বক্সের নমুনা লেখা" },
    { k: "image", l: "হিরো ব্যানারের ছবি (ডেস্কটপ/ট্যাবলেট)", img: true, hint: "লিংক দিন অথবা আপলোড করুন। চওড়া ছবি ভালো (যেমন ২০৪৮×৭৬৮)। ফাঁকা রাখলে সাইটের নিজস্ব ছবি দেখাবে। এই ছবিই লিংক শেয়ারের প্রিভিউতেও যাবে (গ্লোবাল SEO-তে আলাদা শেয়ার ছবি না দিলে)।" },
    { k: "image_m", l: "হিরো ব্যানারের ছবি (মোবাইল, ঐচ্ছিক)", img: true, hint: "ফাঁকা রাখলে উপরের ছবিই মোবাইলে ব্যবহার হবে। প্রায় বর্গাকার ছবি ভালো (যেমন ৫৬১×৬১৪)।" },
  ] },
  { key: "general", title: "সাধারণ তথ্য ও যোগাযোগ", fields: [
    { k: "email", l: "ইমেইল" }, { k: "whatsapp", l: "হোয়াটসঅ্যাপ নম্বর", hint: "দেশের কোডসহ, + ছাড়া। যেমন 8801712345678" },
    { k: "phone", l: "ফোন নম্বর (ফুটারে দেখানোর জন্য)", hint: "ফাঁকা রাখলে হোয়াটসঅ্যাপ নম্বর দেখাবে" }, { k: "address", l: "ঠিকানা" },
  ] },
  { key: "social", title: "সোশ্যাল মিডিয়া লিংক", note: "ফাঁকা রাখলে ওই আইকন সাইটে দেখাবে না।", fields: [
    { k: "facebook", l: "Facebook পেজের লিংক", hint: "https:// দিয়ে শুরু" }, { k: "telegram", l: "Telegram লিংক" }, { k: "youtube", l: "YouTube লিংক" },
  ] },
  { key: "footer", title: "ফুটার", fields: [
    { k: "about", l: "সংক্ষিপ্ত পরিচিতি", area: true }, { k: "copyright", l: "কপিরাইট লেখা", hint: "বছরের আগে © চিহ্ন নিজে বসে" },
  ] },
  { key: "seo", title: "SEO ও শেয়ার প্রিভিউ (গ্লোবাল)", note: "কনটেন্টে আলাদা SEO না দিলে এই ডিফল্ট ব্যবহার হবে। ছবি ফাঁকা রাখলে সাইটের নিজস্ব ডিফল্ট ছবি (/og-default.png) দেখাবে।", fields: [
    { k: "site_name", l: "ওয়েবসাইটের নাম", hint: "যেমন: BDNursingJobs" },
    { k: "title_suffix", l: "টাইটেলের শেষে যা বসবে", hint: "যেমন: BDNursingJobs" },
    { k: "tagline", l: "ট্যাগলাইন", hint: "যেমন: Built for Your Career." },
    { k: "description", l: "ডিফল্ট SEO ডিসক্রিপশন", area: true },
    { k: "logo", l: "ওয়েবসাইট লোগো", img: true, hint: "লিংক দিন অথবা আপলোড করুন (বর্গাকার ছবি ভালো)" },
    { k: "image", l: "ডিফল্ট সোশ্যাল শেয়ার ছবি", img: true, hint: "১২০০×৬৩০ ছবি ভালো। https:// লিংক অথবা আপলোড" },
  ] },
  { key: "pages", title: "পেজের শিরোনাম ও বিবরণ", note: "ঘর ফাঁকা রাখলে আগের লেখা থাকবে।", fields: [
    { k: "news_t", l: "নিউজ: শিরোনাম" },
    { k: "news_i", l: "নিউজ: ছোট বিবরণ" },
    { k: "art_t", l: "আর্টিকেল: শিরোনাম" },
    { k: "art_i", l: "আর্টিকেল: ছোট বিবরণ" },
    { k: "res_t", l: "ফলাফল: শিরোনাম" },
    { k: "res_i", l: "ফলাফল: ছোট বিবরণ" },
    { k: "course_t", l: "কোর্স: শিরোনাম" },
    { k: "course_i", l: "কোর্স: ছোট বিবরণ" },
    { k: "career_t", l: "ক্যারিয়ার: শিরোনাম" },
    { k: "career_i", l: "ক্যারিয়ার: ছোট বিবরণ" },
  ] },
  { key: "tabs", title: "ফিল্টার ট্যাব", note: "শব্দগুলো কমা দিয়ে লিখুন। শিরোনামে শব্দ মিললে পোস্টটি ওই ট্যাবে আসবে।", fields: [
    { k: "news1", l: "নিউজ ট্যাব 1: নাম" },
    { k: "news1k", l: "নিউজ ট্যাব 1: শব্দ" },
    { k: "news2", l: "নিউজ ট্যাব 2: নাম" },
    { k: "news2k", l: "নিউজ ট্যাব 2: শব্দ" },
    { k: "news3", l: "নিউজ ট্যাব 3: নাম" },
    { k: "news3k", l: "নিউজ ট্যাব 3: শব্দ" },
    { k: "art1", l: "আর্টিকেল ট্যাব 1: নাম" },
    { k: "art1k", l: "আর্টিকেল ট্যাব 1: শব্দ" },
    { k: "art2", l: "আর্টিকেল ট্যাব 2: নাম" },
    { k: "art2k", l: "আর্টিকেল ট্যাব 2: শব্দ" },
    { k: "art3", l: "আর্টিকেল ট্যাব 3: নাম" },
    { k: "art3k", l: "আর্টিকেল ট্যাব 3: শব্দ" },
    { k: "res1", l: "ফলাফল ট্যাব 1: নাম" },
    { k: "res1k", l: "ফলাফল ট্যাব 1: শব্দ" },
    { k: "res2", l: "ফলাফল ট্যাব 2: নাম" },
    { k: "res2k", l: "ফলাফল ট্যাব 2: শব্দ" },
  ] },
  { key: "career", title: "ক্যারিয়ার পেজের কার্ড", note: "ঘর ফাঁকা রাখলে আগের লেখা থাকবে।", fields: [
    { k: "cv_t", l: "কার্ড ১ (CV): নাম" },
    { k: "cv_d", l: "কার্ড ১ (CV): বিবরণ" },
    { k: "cv_b", l: "কার্ড ১ (CV): বাটন" },
    { k: "guide_t", l: "কার্ড ২ (গাইডলাইন): নাম" },
    { k: "guide_d", l: "কার্ড ২ (গাইডলাইন): বিবরণ" },
    { k: "guide_b", l: "কার্ড ২ (গাইডলাইন): বাটন" },
    { k: "job_t", l: "কার্ড ৩ (চাকরি): নাম" },
    { k: "job_d", l: "কার্ড ৩ (চাকরি): বিবরণ" },
    { k: "job_b", l: "কার্ড ৩ (চাকরি): বাটন" },
    { k: "cta", l: "নিচের বক্সের লেখা" },
    { k: "cta_b", l: "নিচের বক্সের বাটন" },
  ] },
  { key: "counters", title: "হোমপেজের সংখ্যা", note: "CV-র আসল সংখ্যা ইংরেজি অঙ্কে লিখুন, ফাঁকা রাখলে ০ দেখাবে। MCQ প্রশ্ন ও পরীক্ষায় অংশগ্রহণ নিজে থেকে গোনা হয়।", fields: [
    { k: "cv", l: "কতজন CV বানিয়েছেন" },
    { k: "visitors", l: "মোট ভিজিটর" }, { k: "mcq", l: "মোট MCQ প্রশ্ন (ব্যবহার হয় না, নিজে থেকে গোনা হয়)" },
  ] },
  { key: "slides", title: "হিরো স্লাইড ২, ৩, ৪", note: "স্লাইড ১ উপরের হিরো বক্সে। ঘর ফাঁকা রাখলে আগের লেখা ও ছবি থাকবে।", fields: [
    { k: "s2_pill", l: "স্লাইড 2: উপরের ছোট লেখা" },
    { k: "s2_title", l: "স্লাইড 2: সাদা শিরোনাম" },
    { k: "s2_gold", l: "স্লাইড 2: হলুদ শিরোনাম" },
    { k: "s2_sub", l: "স্লাইড 2: নিচের লেখা" },
    { k: "s2_img", l: "স্লাইড 2: ছবি (২০৪৮×৭৬৮)", img: true },
    { k: "s3_pill", l: "স্লাইড 3: উপরের ছোট লেখা" },
    { k: "s3_title", l: "স্লাইড 3: সাদা শিরোনাম" },
    { k: "s3_gold", l: "স্লাইড 3: হলুদ শিরোনাম" },
    { k: "s3_sub", l: "স্লাইড 3: নিচের লেখা" },
    { k: "s3_img", l: "স্লাইড 3: ছবি (২০৪৮×৭৬৮)", img: true },
    { k: "s4_pill", l: "স্লাইড 4: উপরের ছোট লেখা" },
    { k: "s4_title", l: "স্লাইড 4: সাদা শিরোনাম" },
    { k: "s4_gold", l: "স্লাইড 4: হলুদ শিরোনাম" },
    { k: "s4_sub", l: "স্লাইড 4: নিচের লেখা" },
    { k: "s4_img", l: "স্লাইড 4: ছবি (২০৪৮×৭৬৮)", img: true },
  ] },
  { key: "pageimg", title: "পেজের হিরো ছবি (বাস্তব ছবি)", note: "প্রতিটি পেজের ব্যানারের ডান পাশে দেখানোর ছবি। শুধু বস্তুর ছবি (বই, নথি, হাসপাতাল ভবন, যন্ত্রপাতি) ব্যবহার করুন; আপলোডের আগে নিশ্চিত করুন ছবিটি বাণিজ্যিক ব্যবহারের জন্য লাইসেন্সপ্রাপ্ত (যেমন Unsplash/Pexels/Pixabay)। ফাঁকা রাখলে শুধু ব্র্যান্ড রঙের ব্যানার দেখাবে।", fields: [
    { k: "career", l: "ক্যারিয়ার", img: true }, { k: "cv", l: "CV সার্ভিস", img: true }, { k: "jobs", l: "চাকরির ডিটেইল/তালিকা পেজ", img: true },
    { k: "result", l: "রেজাল্ট", img: true }, { k: "exam", l: "পরীক্ষার প্রস্তুতি", img: true }, { k: "course", l: "কোর্স ও স্টাডি ম্যাটেরিয়াল", img: true },
    { k: "news", l: "নিউজ", img: true }, { k: "article", l: "আর্টিকেল", img: true }, { k: "info", l: "অন্যান্য পেজ (About, Contact, Policy)", img: true },
  ] },
  { key: "cv", title: "CV সেবা", fields: [{ k: "price", l: "CV-র দাম (টাকা)", hint: "ফাঁকা রাখলে হোমপেজে দাম দেখাবে না। যেমন: ১০০" }] },
];
const EMPTY: Record<string, Record<string, string>> = {
  mcq_stats: { q_on: "yes", q: "", t_on: "yes", t: "", e_on: "yes", e: "" },
  announcement: { visible: "auto", text: "", link: "" },
  hero: { pill: "", headline: "", highlight: "", subline: "", placeholder: "", image: "", image_m: "" },
  general: { email: "", whatsapp: "", phone: "", address: "" },
  social: { facebook: "", telegram: "", youtube: "" },
  footer: { about: "", copyright: "" },
  seo: { site_name: "", title_suffix: "", tagline: "", description: "", image: "", logo: "" },
  cv: { price: "" },
  slides: {"s2_pill": "", "s2_title": "", "s2_gold": "", "s2_sub": "", "s2_img": "", "s3_pill": "", "s3_title": "", "s3_gold": "", "s3_sub": "", "s3_img": "", "s4_pill": "", "s4_title": "", "s4_gold": "", "s4_sub": "", "s4_img": ""},
  counters: { cv: "", visitors: "", mcq: "" },
  pages: {"news_t": "", "news_i": "", "art_t": "", "art_i": "", "res_t": "", "res_i": "", "course_t": "", "course_i": "", "career_t": "", "career_i": ""},
  tabs: {"news1": "", "news1k": "", "news2": "", "news2k": "", "news3": "", "news3k": "", "art1": "", "art1k": "", "art2": "", "art2k": "", "art3": "", "art3k": "", "res1": "", "res1k": "", "res2": "", "res2k": ""},
  career: {"cv_t": "", "cv_d": "", "cv_b": "", "guide_t": "", "guide_d": "", "guide_b": "", "job_t": "", "job_d": "", "job_b": "", "cta": "", "cta_b": ""},
  pageimg: { career: "", cv: "", jobs: "", result: "", exam: "", course: "", news: "", article: "", info: "" },
};

async function api(path: string, token: string, init: RequestInit = {}) {
  const r = await fetch(`${sbUrl}/rest/v1/${path}`, { ...init, headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(t || String(r.status));
  return t ? JSON.parse(t) : null;
}

const CSS = `
.sa *{box-sizing:border-box}
.sa{font-family:'Baloo Da 2','Hind Siliguri',sans-serif;background:#F6F1F5;min-height:100vh;color:#2A1E27;padding-bottom:60px}
.sa a{color:inherit;text-decoration:none}
.sa .top{background:#4A0029;color:#fff;position:sticky;top:0;z-index:10}
.sa .top .in{max-width:900px;margin:0 auto;padding:0 20px;min-height:60px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.sa .c{max-width:900px;margin:0 auto;padding:18px 20px}
.sa .card{background:#fff;border-radius:16px;padding:18px;margin-bottom:14px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.sa h2{margin:0 0 4px;font-size:20px}
.sa .mut{color:#6B5863;font-size:14px;margin:0 0 10px}
.sa .inp{width:100%;min-height:46px;border:1px solid #E0CCD8;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff;color:#2A1E27}
.sa textarea.inp{padding:10px 12px;min-height:90px;resize:vertical}
.sa .inp:focus{outline:2px solid #B0006D;outline-offset:1px}
.sa label.f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;margin-bottom:12px}
.sa label.f small{font-weight:400;color:#6B5863}
.sa .pb{min-height:44px;padding:0 18px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.sa .pb:disabled{opacity:.55}
.sa .gb{min-height:38px;padding:0 12px;border-radius:10px;border:1px solid #E0CCD8;background:#fff;color:#2A1E27;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center}
.sa .gb.on{background:#FFC21A;border-color:#FFC21A;font-weight:700}
.sa .it{border-bottom:1px solid #F1E6ED;padding:10px 0;display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
.sa .it:last-child{border-bottom:0}
.sa .toast{position:fixed;left:50%;transform:translateX(-50%);bottom:22px;background:#2A1E27;color:#fff;padding:12px 18px;border-radius:12px;z-index:50;max-width:90vw}
.sa .toast.err{background:#B3261E}
`;

type JobRow = { id: number; title: string; org: string; is_featured?: boolean };

export default function SiteAdmin() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [vals, setVals] = useState<Record<string, Record<string, string>>>(EMPTY);
  const [busy, setBusy] = useState<string>("");
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [toast, setToast] = useState<{ m: string; e?: boolean } | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { if (!loaded) return; const h = location.hash.slice(1); if (!h) return; const t = setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: "smooth", block: "start" }), 150); return () => clearTimeout(t); }, [loaded]);

  const say = (m: string, e = false) => { setToast({ m, e }); setTimeout(() => setToast(null), 3200); };
  useEffect(() => { try { setToken(localStorage.getItem("bnj_token") || ""); } catch {} }, []);
  const logout = (m = "") => { setToken(""); try { localStorage.removeItem("bnj_token"); } catch {} if (m) say(m, true); };

  async function load() {
    try {
      const rows: { key: string; value: Record<string, string> }[] = await api("site_settings?select=key,value", token);
      const next = JSON.parse(JSON.stringify(EMPTY));
      for (const k of Object.keys(next)) Object.assign(next[k], (DEFAULTS as any)[k]);
      for (const r of rows) if (next[r.key]) for (const f of Object.keys(next[r.key])) if (typeof r.value?.[f] === "string") next[r.key][f] = r.value[f];
      setVals(next); setLoaded(true);
    } catch (e) { setLoaded(false); say("সেটিং লোড হয়নি। আগে SQL চালানো হয়েছে কি না দেখুন, অথবা আবার লগইন করুন।", true); }
    try { setJobs(await api("jobs?select=id,title,org,is_featured&order=created_at.desc&limit=100", token)); } catch { setJobs([]); }
  }
  useEffect(() => { if (token) load(); }, [token]);

  async function login() {
    setBusy("login");
    try {
      const r = await fetch(`${sbUrl}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: sbKey, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
      const d = await r.json();
      if (!r.ok || !d.access_token) throw new Error();
      try { localStorage.setItem("bnj_token", d.access_token); } catch {}
      setToken(d.access_token); setPw("");
    } catch { say("ইমেইল বা পাসওয়ার্ড ভুল।", true); }
    setBusy("");
  }

  async function uploadImg(file: File | undefined, g: string, k: string) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return say("শুধু JPG, PNG বা WebP ছবি দিন।", true);
    if (file.size > 5 * 1024 * 1024) return say("ছবি ৫ MB-এর কম হতে হবে।", true);
    setBusy("up");
    try {
      const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${file.type.split("/")[1].replace("jpeg", "jpg")}`;
      const r = await fetch(`${sbUrl}/storage/v1/object/news-images/${name}`, { method: "POST", headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": file.type }, body: file });
      if (!r.ok) throw new Error();
      setVals((o) => ({ ...o, [g]: { ...o[g], [k]: `${sbUrl}/storage/v1/object/public/news-images/${name}` } }));
      say("ছবি আপলোড হয়েছে। এবার সংরক্ষণ করুন।");
    } catch { say("আপলোড হয়নি। ছবির লিংক দিন।", true); }
    setBusy("");
  }

  async function save(key: string) {
    setBusy(key);
    try {
      const value: Record<string, string> = {};
      for (const [k, v] of Object.entries(vals[key])) {
        const t = String(v ?? "").trim();
        value[k] = key === "mcq_stats" ? t : t.slice(0, 600);
      }
      await api("site_settings?on_conflict=key", token, { method: "POST", body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }), headers: { Prefer: "resolution=merge-duplicates,return=minimal" } });
      say("সংরক্ষণ হয়েছে। সাইটে প্রায় ১ মিনিটের মধ্যে দেখা যাবে।");
    } catch { say("সংরক্ষণ করা যায়নি। SQL চালানো হয়েছে কি না দেখুন।", true); }
    setBusy("");
  }

  async function toggleFeat(j: JobRow) {
    try {
      await api(`jobs?id=eq.${j.id}`, token, { method: "PATCH", body: JSON.stringify({ is_featured: !j.is_featured }), headers: { Prefer: "return=minimal" } });
      setJobs(jobs.map((x) => (x.id === j.id ? { ...x, is_featured: !j.is_featured } : x)));
    } catch { say("বদলানো যায়নি। SQL চালানো হয়েছে কি না দেখুন।", true); }
  }

  const head = (<><style>{CSS}</style></>);
  const Toast = toast ? <div className={toast.e ? "toast err" : "toast"}>{toast.m}</div> : null;

  if (!token) return (
    <div className="sa">{head}<div className="c" style={{ maxWidth: 420, paddingTop: 50 }}><div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h2>সাইট সেটিং: লগইন</h2>
      <input className="inp" type="email" placeholder="ইমেইল" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="inp" type="password" placeholder="পাসওয়ার্ড" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} />
      <button className="pb" disabled={busy === "login"} onClick={login}>{busy === "login" ? "অপেক্ষা করুন..." : "লগইন"}</button>
    </div></div>{Toast}</div>
  );

  return (
    <div className="sa">{head}
      <div className="top"><div className="in"><b style={{ fontSize: 18 }}>সাইট সেটিং</b>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} href="/admin">ড্যাশবোর্ড</a>
          <a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} href="/admin/content">কনটেন্ট</a>
          <a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} href="/admin/mcq">MCQ</a>
          <a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} href="/admin/ads">বিজ্ঞাপন</a><a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} href="/admin/demos">ডেমো</a>
          <a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} href="/" target="_blank" rel="noopener noreferrer">সাইট দেখুন</a>
          <button className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} onClick={() => logout()}>লগআউট</button>
        </div></div></div>
      <div className="c">
        {!loaded && <div className="card" style={{ color: "#8C1D18" }}>সেটিং লোড হয়নি। Supabase-এ <b>cms_settings.sql</b> চালানো না হলে সংরক্ষণ কাজ করবে না।</div>}
        {GROUPS.map((g) => (
          <div key={g.key} id={g.key} className="card" style={{ scrollMarginTop: 80 }}>
            <h2>{g.title}</h2>{g.note && <p className="mut">{g.note}</p>}
            {g.fields.map((f) => (
              <label key={f.k} className="f"><span>{f.l}</span>
                {f.select ? <select className="inp" value={vals[g.key][f.k] || f.select[0][0]} onChange={(e) => setVals({ ...vals, [g.key]: { ...vals[g.key], [f.k]: e.target.value } })}>{f.select.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                  : f.area ? <textarea className="inp" value={vals[g.key][f.k] || ""} onChange={(e) => setVals({ ...vals, [g.key]: { ...vals[g.key], [f.k]: e.target.value } })} />
                  : f.img ? <><input className="inp" placeholder="https://..." value={vals[g.key][f.k] || ""} onChange={(e) => setVals({ ...vals, [g.key]: { ...vals[g.key], [f.k]: e.target.value } })} /><input className="inp" style={{ paddingTop: 9 }} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy === "up"} onChange={(e) => { uploadImg(e.target.files?.[0], g.key, f.k); e.target.value = ""; }} />{vals[g.key][f.k] && <><img src={vals[g.key][f.k]} alt="প্রিভিউ" style={{ width: "100%", maxWidth: 320, borderRadius: 10, border: "1px solid #E0CCD8" }} /><button type="button" className="gb" style={{ color: "#B3261E", width: "fit-content" }} onClick={() => setVals({ ...vals, [g.key]: { ...vals[g.key], [f.k]: "" } })}>ছবি মুছুন</button></>}</>
                : <input className="inp" inputMode={g.key === "mcq_stats" ? "numeric" : undefined} value={vals[g.key][f.k] || ""} onChange={(e) => setVals({ ...vals, [g.key]: { ...vals[g.key], [f.k]: g.key === "mcq_stats" ? e.target.value.replace(/[^0-9০-৯]/g, "") : e.target.value } })} />}
                {f.hint && <small>{f.hint}</small>}</label>
            ))}
            <button className="pb" disabled={busy === g.key} onClick={() => save(g.key)}>{busy === g.key ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}</button>
          </div>
        ))}
        <div id="sharecache" className="card" style={{ scrollMarginTop: 80 }}><h2>শেয়ার প্রিভিউ ক্যাশ রিফ্রেশ</h2><p className="mut">ছবি বা SEO বদলানোর পর Facebook/Messenger/WhatsApp পুরনো প্রিভিউ দেখালে নিচের টুলে লিংক দিয়ে "Scrape Again" করুন। সাইটের নিজের পেজে পরিবর্তন সঙ্গে সঙ্গেই কার্যকর হয়।</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <a className="gb" href="https://developers.facebook.com/tools/debug/" target="_blank" rel="noopener noreferrer">Facebook Debugger</a>
            <a className="gb" href="https://www.linkedin.com/post-inspector/" target="_blank" rel="noopener noreferrer">LinkedIn Inspector</a>
            <a className="gb" href="https://t.me/webpagebot" target="_blank" rel="noopener noreferrer">Telegram (@WebpageBot)</a>
          </div></div>
        <div id="featured" className="card" style={{ scrollMarginTop: 80 }}><h2>হোমপেজে Featured চাকরি</h2><p className="mut">তারা চিহ্নিত চাকরিগুলো হোমপেজের "Featured Jobs"-এ আগে দেখাবে (সর্বোচ্চ ৩টি)। কোনোটা চিহ্নিত না থাকলে হোমপেজে Featured Jobs অংশটি লুকানো থাকবে।</p>
          {jobs.map((j) => <div key={j.id} className="it"><span>{j.title} <span className="mut">· {j.org}</span></span><button className={j.is_featured ? "gb on" : "gb"} onClick={() => toggleFeat(j)}>{j.is_featured ? "★ Featured" : "☆ চিহ্নিত করুন"}</button></div>)}
          {jobs.length === 0 && <p className="mut">কোনো চাকরি নেই।</p>}</div>
      </div>{Toast}
    </div>
  );
}
