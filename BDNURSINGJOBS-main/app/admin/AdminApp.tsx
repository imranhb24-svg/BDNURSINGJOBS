"use client";
import { useEffect, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";

type Field = { k: string; l: string; t?: "date" | "area" | "select" | "image" | "pdf"; req?: boolean; opts?: string[]; hint?: string };
const TABLES: Record<string, { label: string; one: string; fields: Field[]; featured?: boolean }> = {
  jobs: {
    label: "চাকরি", one: "চাকরি",
    fields: [
      { k: "title", l: "পদের নাম", req: true },
      { k: "org", l: "প্রতিষ্ঠানের নাম", req: true },
      { k: "type", l: "ধরন", t: "select", req: true, opts: ["সরকারি", "বেসরকারি", "এনজিও", "বিদেশে"] },
      { k: "district", l: "জেলা" },
      { k: "salary", l: "বেতন", hint: "যেমন: আলোচনা সাপেক্ষে" },
      { k: "deadline", l: "আবেদনের শেষ তারিখ", t: "date" },
      { k: "vacancies", l: "পদসংখ্যা", hint: "যেমন: ১০ জন" },
      { k: "qualification", l: "শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা", t: "area" },
      { k: "description", l: "বিবরণ (অন্যান্য শর্ত)", t: "area" },
      { k: "how_to_apply", l: "আবেদন প্রক্রিয়া", t: "area" },
      { k: "apply_url", l: "আবেদনের লিংক", hint: "https:// দিয়ে শুরু" },
      { k: "logo_url", l: "প্রতিষ্ঠানের লোগো (ঐচ্ছিক)", t: "image", hint: "লিংক দিন অথবা ফোন/কম্পিউটার থেকে আপলোড করুন" },
      { k: "seo_title", l: "SEO টাইটেল (ঐচ্ছিক)", hint: "ফাঁকা রাখলে শিরোনামই ব্যবহার হবে। ৬০ অক্ষরের মধ্যে ভালো" },
      { k: "seo_description", l: "SEO ডিসক্রিপশন (ঐচ্ছিক)", t: "area", hint: "গুগল ও ফেসবুক/হোয়াটসঅ্যাপ প্রিভিউয়ের লেখা। ১৬০ অক্ষরের মধ্যে ভালো" },
      { k: "canonical_url", l: "ক্যানোনিক্যাল URL (ঐচ্ছিক)", hint: "ফাঁকা রাখলে স্বয়ংক্রিয় লিংক ব্যবহার হবে" },
      { k: "share_image_url", l: "শেয়ার ছবি (ঐচ্ছিক)", t: "image", hint: "ফেসবুক/হোয়াটসঅ্যাপ/মেসেঞ্জার/টেলিগ্রামে দেখানোর ছবি (১২০০×৬৩০ ভালো)" },
    ],
  },
  results: {
    label: "রেজাল্ট", one: "রেজাল্ট",
    fields: [
      { k: "title", l: "শিরোনাম", req: true },
      { k: "badges", l: "ব্যাজ (কমা দিয়ে)", hint: "যেমন: Popular, ১২ পৃষ্ঠা, ৬টি ভিডিও" },
      { k: "image_url", l: "কার্ডের ছবি (ঐচ্ছিক)", t: "image" },
      { k: "published_on", l: "প্রকাশের তারিখ", t: "date" },
      { k: "description", l: "বিবরণ", t: "area" },
      { k: "link", l: "রেজাল্ট PDF বা মূল লিংক", t: "pdf", hint: "PDF আপলোড করুন (১৫ MB পর্যন্ত), অথবা লিংক দিন" },
      { k: "seo_title", l: "SEO টাইটেল (ঐচ্ছিক)", hint: "ফাঁকা রাখলে শিরোনামই ব্যবহার হবে। ৬০ অক্ষরের মধ্যে ভালো" },
      { k: "seo_description", l: "SEO ডিসক্রিপশন (ঐচ্ছিক)", t: "area", hint: "গুগল ও ফেসবুক/হোয়াটসঅ্যাপ প্রিভিউয়ের লেখা। ১৬০ অক্ষরের মধ্যে ভালো" },
      { k: "canonical_url", l: "ক্যানোনিক্যাল URL (ঐচ্ছিক)", hint: "ফাঁকা রাখলে স্বয়ংক্রিয় লিংক ব্যবহার হবে" },
      { k: "share_image_url", l: "শেয়ার ছবি (ঐচ্ছিক)", t: "image", hint: "ফেসবুক/হোয়াটসঅ্যাপ/মেসেঞ্জার/টেলিগ্রামে দেখানোর ছবি (১২০০×৬৩০ ভালো)" },
    ],
  },
  news: {
    label: "নিউজ", one: "নিউজ",
    fields: [
      { k: "title", l: "শিরোনাম", req: true },
      { k: "author", l: "প্রতিবেদকের নাম (ঐচ্ছিক)", hint: "ফাঁকা রাখলে 'প্রতিবেদক' দেখাবে" },
      { k: "summary", l: "সংক্ষেপ", t: "area" },
      { k: "body", l: "পুরো লেখা", t: "area" },
      { k: "image_url", l: "ফিচার্ড ছবি (ঐচ্ছিক)", t: "image", hint: "ছবির লিংক দিন অথবা ফোন/কম্পিউটার থেকে আপলোড করুন" },
      { k: "source_url", l: "সূত্রের লিংক", hint: "https:// দিয়ে শুরু" },
      { k: "seo_title", l: "SEO টাইটেল (ঐচ্ছিক)", hint: "ফাঁকা রাখলে শিরোনামই ব্যবহার হবে। ৬০ অক্ষরের মধ্যে ভালো" },
      { k: "seo_description", l: "SEO ডিসক্রিপশন (ঐচ্ছিক)", t: "area", hint: "গুগল ও ফেসবুক/হোয়াটসঅ্যাপ প্রিভিউয়ের লেখা। ১৬০ অক্ষরের মধ্যে ভালো" },
      { k: "canonical_url", l: "ক্যানোনিক্যাল URL (ঐচ্ছিক)", hint: "ফাঁকা রাখলে স্বয়ংক্রিয় লিংক ব্যবহার হবে" },
      { k: "share_image_url", l: "শেয়ার ছবি (ঐচ্ছিক)", t: "image", hint: "ফেসবুক/হোয়াটসঅ্যাপ/মেসেঞ্জার/টেলিগ্রামে দেখানোর ছবি (১২০০×৬৩০ ভালো)" },
    ],
  },
  articles: {
    label: "আর্টিকেল", one: "আর্টিকেল",
    fields: [
      { k: "title", l: "শিরোনাম", req: true },
      { k: "badges", l: "ব্যাজ (কমা দিয়ে)", hint: "যেমন: Popular, ১২ পৃষ্ঠা, ৬টি ভিডিও" },
      { k: "image_url", l: "কার্ডের ছবি (ঐচ্ছিক)", t: "image" },
      { k: "author", l: "প্রতিবেদকের নাম (ঐচ্ছিক)", hint: "ফাঁকা রাখলে 'প্রতিবেদক' দেখাবে" },
      { k: "summary", l: "সংক্ষেপ", t: "area" },
      { k: "body", l: "পুরো লেখা", t: "area" },
      { k: "seo_title", l: "SEO টাইটেল (ঐচ্ছিক)", hint: "ফাঁকা রাখলে শিরোনামই ব্যবহার হবে। ৬০ অক্ষরের মধ্যে ভালো" },
      { k: "seo_description", l: "SEO ডিসক্রিপশন (ঐচ্ছিক)", t: "area", hint: "গুগল ও ফেসবুক/হোয়াটসঅ্যাপ প্রিভিউয়ের লেখা। ১৬০ অক্ষরের মধ্যে ভালো" },
      { k: "canonical_url", l: "ক্যানোনিক্যাল URL (ঐচ্ছিক)", hint: "ফাঁকা রাখলে স্বয়ংক্রিয় লিংক ব্যবহার হবে" },
      { k: "share_image_url", l: "শেয়ার ছবি (ঐচ্ছিক)", t: "image", hint: "ফেসবুক/হোয়াটসঅ্যাপ/মেসেঞ্জার/টেলিগ্রামে দেখানোর ছবি (১২০০×৬৩০ ভালো)" },
    ],
  },
  courses: {
    label: "কোর্স ও স্টাডি", one: "কোর্স/স্টাডি ম্যাটেরিয়াল", featured: true,
    fields: [
      { k: "title", l: "শিরোনাম", req: true },
      { k: "badges", l: "ব্যাজ (কমা দিয়ে)", hint: "যেমন: Popular, ১২ পৃষ্ঠা, ৬টি ভিডিও" },
      { k: "category", l: "ধরন", t: "select", opts: ["নার্সিং কোর্স", "MCQ", "স্টাডি নোট", "অনলাইন কোর্স"] },
      { k: "summary", l: "সংক্ষেপ", t: "area" },
      { k: "body", l: "পুরো বিবরণ ও লেসন", t: "area", hint: "প্রতিটি লেসন নতুন লাইনে ## দিয়ে শুরু করুন। YouTube লিংক আলাদা লাইনে দিলে ভিডিও দেখাবে।" },
      { k: "image_url", l: "কভার ছবি (ঐচ্ছিক)", t: "image", hint: "ছবির লিংক দিন অথবা ফোন/কম্পিউটার থেকে আপলোড করুন" },
      { k: "link", l: "বাইরের লিংক (ঐচ্ছিক)", hint: "https:// দিয়ে শুরু" },
      { k: "seo_title", l: "SEO টাইটেল (ঐচ্ছিক)", hint: "ফাঁকা রাখলে শিরোনামই ব্যবহার হবে। ৬০ অক্ষরের মধ্যে ভালো" },
      { k: "seo_description", l: "SEO ডিসক্রিপশন (ঐচ্ছিক)", t: "area", hint: "১৬০ অক্ষরের মধ্যে ভালো" },
    ],
  },
};

type R = { id: number; title: string; is_published: boolean; created_at: string; [k: string]: any };

async function api(path: string, token: string, init: RequestInit = {}) {
  const r = await fetch(`${sbUrl}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const t = await r.text();
  if (!r.ok) throw new Error(t || String(r.status));
  return t ? JSON.parse(t) : null;
}

const bn = (n: number) => n.toLocaleString("bn-BD");
const fd = (d?: string | null) => {
  if (!d) return "";
  const x = new Date(d);
  return isNaN(x.getTime()) ? "" : x.toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" });
};

const CSS = `
*{box-sizing:border-box}
body{margin:0}
.ad{font-family:'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif;background:#F6F1F5;color:#2A1E27;min-height:100vh}
.ad a{color:inherit;text-decoration:none}
.top{background:#4A0029;color:#fff;position:sticky;top:0;z-index:10}
.top .in{max-width:1000px;margin:0 auto;padding:0 20px;height:64px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:19px}
.dot{width:34px;height:34px;border-radius:10px;background:#B0006D;display:flex;align-items:center;justify-content:center;font-size:16px}
.tb{display:flex;gap:8px}
.tbtn{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #7A2D5B;background:transparent;color:#fff;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center}
.ctn{max-width:1000px;margin:0 auto;padding:20px}
.stats{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
.st{background:#fff;border:2px solid transparent;border-radius:16px;padding:16px;text-align:left;font:inherit;cursor:pointer;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.st.on{border-color:#B0006D}
.st .n{font-size:30px;font-weight:700;color:#B0006D;line-height:1.1}
.st .l{font-size:15px;font-weight:600}
.st .s{font-size:12px;color:#6B5863}
@media (max-width:720px){.stats{grid-template-columns:repeat(2,1fr)}.fg{grid-template-columns:1fr!important}}
.bar{display:flex;gap:10px;margin:20px 0 14px}
.inp{width:100%;min-height:46px;border:1px solid #E0CCD8;border-radius:12px;padding:0 14px;font:inherit;font-size:16px;background:#fff;color:#2A1E27}
textarea.inp{padding:12px;min-height:120px;resize:vertical}
.inp:focus{outline:2px solid #B0006D;outline-offset:1px}
.pb{min-height:46px;padding:0 20px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer;white-space:nowrap}
.pb:disabled{opacity:.6}
.gb{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #E0CCD8;background:#fff;color:#2A1E27;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center}
.card{background:#fff;border-radius:16px;padding:20px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.fg{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:14px 0}
.full{grid-column:1/-1}
.fld{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:600}
.fld small{font-weight:400;color:#6B5863}
.it{background:#fff;border-radius:14px;padding:14px 16px;margin-bottom:10px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;box-shadow:0 2px 10px rgba(61,10,42,.05)}
.it .m{flex:1 1 240px;min-width:0}
.it .t{font-size:17px;font-weight:700;overflow-wrap:anywhere}
.it .d{font-size:13px;color:#6B5863;margin-top:2px}
.bd{display:inline-block;font-size:12px;font-weight:600;padding:2px 10px;border-radius:999px;margin-right:8px}
.bd.on{background:#E3F5E9;color:#1B7F3B}.bd.off{background:#F3EDF1;color:#6B5863}
.acts{display:flex;gap:6px;flex-wrap:wrap}
.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:#2A1E27;color:#fff;padding:12px 20px;border-radius:12px;z-index:50;font-size:15px;max-width:90vw}
.toast.err{background:#B3261E}
.login{max-width:420px;margin:0 auto;padding:60px 20px}
`;

export default function AdminApp() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState("jobs");
  useEffect(() => { const h = location.hash.slice(1); if (h && h in TABLES) setTab(h); }, []);
  const [rows, setRows] = useState<R[]>([]);
  const [counts, setCounts] = useState<Record<string, [number, number]>>({});
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ m: string; err?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  function say(m: string, err = false) {
    setToast({ m, err });
    setTimeout(() => setToast(null), 2800);
  }
  useEffect(() => { try { setToken(localStorage.getItem("bnj_token") || ""); } catch {} }, []);

  function logout(m = "") {
    setToken("");
    try { localStorage.removeItem("bnj_token"); } catch {}
    if (m) say(m, true);
  }

  async function loadCounts() {
    const out: Record<string, [number, number]> = {};
    for (const t of Object.keys(TABLES)) {
      try {
        const d: { is_published: boolean }[] = await api(`${t}?select=is_published`, token);
        out[t] = [d.length, d.filter((x) => x.is_published).length];
      } catch { out[t] = [0, 0]; }
    }
    setCounts(out);
  }
  async function load() {
    if (!token) return;
    try {
      setRows(await api(`${tab}?select=*&order=created_at.desc`, token));
    } catch (e: any) { if (/JWT|401|403|expired/i.test(String(e?.message))) logout("আবার লগইন করুন।"); else { setRows([]); say("তালিকা লোড হয়নি। এই ধরনের জন্য Supabase-এ প্রয়োজনীয় SQL (courses.sql) চালানো হয়েছে কি?", true); } }
  }
  useEffect(() => { if (token) loadCounts(); }, [token]);
  useEffect(() => { setOpen(false); setEditId(null); setForm({}); setQ(""); load(); }, [token, tab]);

  async function login() {
    setBusy(true);
    try {
      const r = await fetch(`${sbUrl}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: sbKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pw }),
      });
      const d = await r.json();
      if (!r.ok || !d.access_token) throw new Error();
      try { localStorage.setItem("bnj_token", d.access_token); } catch {}
      setToken(d.access_token); setPw("");
    } catch { say("ইমেইল বা পাসওয়ার্ড ভুল।", true); }
    setBusy(false);
  }

  function startNew() { setEditId(null); setForm({}); setOpen(true); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function startEdit(r: R) {
    const f: Record<string, string> = {};
    for (const x of TABLES[tab].fields) f[x.k] = r[x.k] ?? "";
    setForm(f); setEditId(r.id); setOpen(true); window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save() {
    const cfg = TABLES[tab];
    for (const f of cfg.fields) if (f.req && !(form[f.k] || "").trim()) { say(`"${f.l}" লিখুন।`, true); return; }
    const body: Record<string, string | null> = {};
    for (const f of cfg.fields) body[f.k] = (form[f.k] || "").trim() || null;
    setBusy(true);
    const write = (b: Record<string, string | null>) => editId
      ? api(`${tab}?id=eq.${editId}`, token, { method: "PATCH", body: JSON.stringify(b), headers: { Prefer: "return=minimal" } })
      : api(tab, token, { method: "POST", body: JSON.stringify(b), headers: { Prefer: "return=minimal" } });
    try {
      try { await write(body); }
      catch (e: any) {
        // নতুন কলাম (পদসংখ্যা ইত্যাদি) এখনো ডেটাবেসে না থাকলে বাকি তথ্য সংরক্ষণ হবে
        if (!/PGRST204|column|vacancies|qualification|how_to_apply|logo_url|seo_title|seo_description|share_image_url|canonical_url/.test(String(e?.message))) throw e;
        const b2 = { ...body }; delete b2.vacancies; delete b2.qualification; delete b2.how_to_apply; delete b2.logo_url; delete b2.seo_title; delete b2.seo_description; delete b2.share_image_url; delete b2.canonical_url;
        await write(b2);
        say("সংরক্ষণ হয়েছে, কিন্তু নতুন কলামের তথ্য (SEO/পদসংখ্যা ইত্যাদি) সংরক্ষণ হয়নি। Supabase-এ site_updates.sql ও seo_update.sql চালান।", true);
        setOpen(false); setEditId(null); setForm({}); await load(); loadCounts(); setBusy(false); return;
      }
      say(editId ? "সংরক্ষণ হয়েছে।" : "যোগ হয়েছে।");
      setOpen(false); setEditId(null); setForm({});
      await load(); loadCounts();
    } catch { say("সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।", true); }
    setBusy(false);
  }
  async function uploadImg(file: File | undefined, key: string) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return say("শুধু JPG, PNG বা WebP ছবি দিন।", true);
    if (file.size > 5 * 1024 * 1024) return say("ছবি ৫ MB-এর কম হতে হবে।", true);
    setBusy(true);
    try {
      const ext = file.type.split("/")[1].replace("jpeg", "jpg");
      const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const r = await fetch(`${sbUrl}/storage/v1/object/news-images/${name}`, {
        method: "POST",
        headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": file.type },
        body: file,
      });
      if (!r.ok) throw new Error(await r.text());
      setForm((o) => ({ ...o, [key]: `${sbUrl}/storage/v1/object/public/news-images/${name}` }));
      say("ছবি আপলোড হয়েছে।");
    } catch { say("আপলোড হয়নি। Supabase-এ site_updates.sql চালানো হয়েছে কি? অথবা ছবির লিংক দিন।", true); }
    setBusy(false);
  }
  async function uploadPdf(file: File | undefined, key: string) {
    if (!file) return;
    if (file.type !== "application/pdf") return say("শুধু PDF ফাইল দিন।", true);
    if (file.size > 15 * 1024 * 1024) return say("PDF ১৫ MB-এর কম হতে হবে।", true);
    setBusy(true);
    try {
      const name = `result-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`;
      const r = await fetch(`${sbUrl}/storage/v1/object/news-images/${name}`, {
        method: "POST",
        headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": file.type },
        body: file,
      });
      if (!r.ok) throw new Error(await r.text());
      setForm((o) => ({ ...o, [key]: `${sbUrl}/storage/v1/object/public/news-images/${name}` }));
      say("PDF আপলোড হয়েছে। এবার সংরক্ষণ করুন।");
    } catch { say("PDF আপলোড হয়নি। Supabase-এ PDF অনুমতির SQL চালানো হয়েছে কি দেখুন।", true); }
    setBusy(false);
  }
  async function toggle(r: R) {
    try {
      await api(`${tab}?id=eq.${r.id}`, token, { method: "PATCH", body: JSON.stringify({ is_published: !r.is_published }), headers: { Prefer: "return=minimal" } });
      say(r.is_published ? "ড্রাফটে নেওয়া হয়েছে।" : "প্রকাশ হয়েছে।"); await load(); loadCounts();
    } catch { say("বদলানো যায়নি।", true); }
  }
  async function feat(r: R) {
    try {
      await api(`${tab}?id=eq.${r.id}`, token, { method: "PATCH", body: JSON.stringify({ is_featured: !r.is_featured }), headers: { Prefer: "return=minimal" } });
      say(r.is_featured ? "Featured বাদ দেওয়া হয়েছে।" : "Featured করা হয়েছে।"); await load();
    } catch { say("বদলানো যায়নি।", true); }
  }
  async function del(r: R) {
    if (!window.confirm(`"${r.title}" মুছে ফেলবেন? এটা ফেরানো যাবে না।`)) return;
    try { await api(`${tab}?id=eq.${r.id}`, token, { method: "DELETE" }); say("মুছে ফেলা হয়েছে।"); await load(); loadCounts(); } catch { say("মুছা যায়নি।", true); }
  }

  const cfg = TABLES[tab];
  const shown = rows.filter((r) => !q.trim() || JSON.stringify(r).includes(q.trim()));
  const meta = (r: R) =>
    tab === "jobs"
      ? [r.org, r.district, r.type, r.deadline ? `শেষ: ${fd(r.deadline)}` : ""].filter(Boolean).join(" · ")
      : fd(r.published_on ?? r.created_at);

  const head = (
    <>
      <style>{CSS}</style>
    </>
  );

  if (!token) {
    return (
      <div className="ad">
        {head}
        <div className="login">
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="brand" style={{ color: "#B0006D" }}><span className="dot" style={{ color: "#fff" }}>B</span>BD Nursing Jobs</div>
            <h1 style={{ margin: "6px 0 0", fontSize: 24 }}>অ্যাডমিন লগইন</h1>
            <input className="inp" type="email" placeholder="ইমেইল" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="inp" type="password" placeholder="পাসওয়ার্ড" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} />
            <button className="pb" disabled={busy} onClick={login}>{busy ? "অপেক্ষা করুন..." : "লগইন"}</button>
          </div>
        </div>
        {toast && <div className={toast.err ? "toast err" : "toast"}>{toast.m}</div>}
      </div>
    );
  }

  return (
    <div className="ad">
      {head}
      <div className="top">
        <div className="in">
          <div className="brand"><span className="dot">B</span>অ্যাডমিন প্যানেল</div>
          <div className="tb">
            <a className="tbtn" href="/admin">ড্যাশবোর্ড</a>
            <a className="tbtn" href="/admin/ads">বিজ্ঞাপন</a>
            <a className="tbtn" href="/admin/demos">ডেমো</a>
            <a className="tbtn" href="/" target="_blank" rel="noopener noreferrer">সাইট দেখুন</a>
            <button className="tbtn" onClick={() => logout()}>লগআউট</button>
          </div>
        </div>
      </div>

      <div className="ctn">
        <div className="stats">
          {Object.entries(TABLES).map(([k, v]) => (
            <button key={k} className={k === tab ? "st on" : "st"} onClick={() => setTab(k)}>
              <div className="n">{bn(counts[k]?.[0] ?? 0)}</div>
              <div className="l">{v.label}</div>
              <div className="s">প্রকাশিত {bn(counts[k]?.[1] ?? 0)}</div>
            </button>
          ))}
        </div>

        <div className="bar">
          <input className="inp" placeholder={`${cfg.label} খুঁজুন...`} value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="pb" onClick={startNew}>+ নতুন</button>
        </div>

        {open && (
          <div className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>{editId ? `${cfg.one} সম্পাদনা` : `নতুন ${cfg.one} যোগ করুন`}</h2>
            <div className="fg">
              {cfg.fields.map((f) => (
                <label key={f.k} className={f.t === "area" ? "fld full" : "fld"}>
                  <span>{f.l}{f.req ? " *" : ""}</span>
                  {f.t === "area" ? (
                    <textarea className="inp" value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />
                  ) : f.t === "select" ? (
                    <select className="inp" value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}>
                      <option value="">বেছে নিন</option>
                      {f.opts!.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : f.t === "pdf" ? (
                    <>
                      <input className="inp" type="text" placeholder="https://..." value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />
                      <input className="inp" style={{ paddingTop: 9 }} type="file" accept="application/pdf" disabled={busy} onChange={(e) => { uploadPdf(e.target.files?.[0], f.k); e.target.value = ""; }} />
                    </>
                  ) : f.t === "image" ? (
                    <>
                      <input className="inp" type="text" placeholder="https://..." value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />
                      <input className="inp" style={{ paddingTop: 9 }} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { uploadImg(e.target.files?.[0], f.k); e.target.value = ""; }} />
                      {form[f.k] && <img src={form[f.k]} alt="প্রিভিউ" style={{ width: "100%", maxWidth: 360, aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 12, border: "1px solid #E0CCD8" }} />}{form[f.k] && <button type="button" className="gb" style={{ color: "#B3261E", width: "fit-content" }} onClick={() => setForm({ ...form, [f.k]: "" })}>ছবি মুছুন</button>}
                    </>
                  ) : (
                    <input className="inp" type={f.t === "date" ? "date" : "text"} value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />
                  )}
                  {f.hint && <small>{f.hint}</small>}
                </label>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="pb" disabled={busy} onClick={save}>{busy ? "অপেক্ষা করুন..." : "সংরক্ষণ করুন"}</button>
              <button className="gb" onClick={() => { setOpen(false); setEditId(null); setForm({}); }}>বাতিল</button>
            </div>
          </div>
        )}

        {shown.map((r) => (
          <div key={r.id} className="it">
            <div className="m">
              <div className="t">{r.title}</div>
              <div className="d"><span className={r.is_published ? "bd on" : "bd off"}>{r.is_published ? "প্রকাশিত" : "ড্রাফট"}</span>{r.is_featured && <span className="bd on">★ Featured</span>}{meta(r)}</div>
            </div>
            <div className="acts">
              <button className="gb" onClick={() => startEdit(r)}>সম্পাদনা</button>
              <a className="gb" href={`/${tab}/${r.id}`} target="_blank" rel="noopener noreferrer">দেখুন</a>
              <button className="gb" onClick={() => toggle(r)}>{r.is_published ? "ড্রাফটে নিন" : "প্রকাশ করুন"}</button>{cfg.featured && <button className="gb" onClick={() => feat(r)}>{r.is_featured ? "Featured বাদ" : "☆ Featured"}</button>}
              <button className="gb" style={{ color: "#B3261E" }} onClick={() => del(r)}>মুছুন</button>
            </div>
          </div>
        ))}
        {shown.length === 0 && <div className="card" style={{ textAlign: "center", color: "#6B5863" }}>{rows.length === 0 ? `এখনো কোনো ${cfg.one} নেই। "+ নতুন" চাপুন।` : "কিছু পাওয়া যায়নি।"}</div>}
      </div>
      {toast && <div className={toast.err ? "toast err" : "toast"}>{toast.m}</div>}
    </div>
  );
}
