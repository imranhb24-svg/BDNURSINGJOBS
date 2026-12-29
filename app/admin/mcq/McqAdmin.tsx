"use client";
import { useEffect, useState } from "react";
import { sbUrl, sbKey } from "../../lib/supabase";
import { bn, fmtDT, rpc, errText, TYPE_LABEL, MAIN_TYPES } from "../../lib/mcq";

type Exam = { id: number; title: string; exam_type: string; topic: string | null; subject: string | null; description: string | null; duration_minutes: number; negative_marking: number; pass_marks: number | null; starts_at: string | null; ends_at: string | null; show_answers: string; max_attempts: number | null; access: string; price: number; is_published: boolean; course_name?: string | null; seo_title?: string | null; seo_description?: string | null; share_image_url?: string | null };
type Ques = { id: number; exam_id: number; position: number; question: string; option_a: string; option_b: string; option_c: string; option_d: string; correct: string; explanation: string | null; subject: string | null; topic: string | null; difficulty: string; marks: number };
type Bank = Omit<Ques, "exam_id" | "position"> & { created_at?: string };
type Att = { id: string; candidate_name: string; mobile: string; email: string | null; started_at: string; submitted_at: string | null; status: string; total_questions: number | null; correct_count: number | null; wrong_count: number | null; unanswered_count: number | null; total_marks: number | null; obtained_marks: number | null; percentage: number | null; passed: boolean | null };

import Payments from "./Payments";

async function api(path: string, token: string, init: RequestInit = {}) {
  const r = await fetch(`${sbUrl}/rest/v1/${path}`, { ...init, headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(t || String(r.status));
  return t ? JSON.parse(t) : null;
}
async function countQ(examId: number, token: string) {
  const r = await fetch(`${sbUrl}/rest/v1/exam_questions?select=id&exam_id=eq.${examId}`, { method: "HEAD", headers: { apikey: sbKey, Authorization: `Bearer ${token}`, Prefer: "count=exact" } });
  const cr = r.headers.get("content-range") || "";
  return Number(cr.split("/")[1]) || 0;
}

// ---------- CSV / Excel ----------
function parseCSV(text: string): string[][] {
  text = text.replace(/^\uFEFF/, "");
  const first = text.split(/\r?\n/)[0] || "";
  const delim = [",", ";", "\t"].map((d) => [d, first.split(d).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const rows: string[][] = []; let row: string[] = []; let cur = ""; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}
let xlsxP: Promise<any> | null = null;
function loadXLSX(): Promise<any> {
  if ((window as any).XLSX) return Promise.resolve((window as any).XLSX);
  if (!xlsxP) xlsxP = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    s.onload = () => res((window as any).XLSX); s.onerror = () => { xlsxP = null; rej(new Error("xlsx")); };
    document.head.appendChild(s);
  });
  return xlsxP;
}
function download(name: string, blob: Blob) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const csvCell = (v: unknown) => { const s = v === null || v === undefined ? "" : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const toCSV = (rows: unknown[][]) => "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");

const HEAD = ["Question", "Option A", "Option B", "Option C", "Option D", "Correct Answer", "Explanation", "Subject", "Topic", "Difficulty Level", "Marks"];
const SAMPLE = [
  ["মানবদেহের সবচেয়ে বড় অঙ্গ কোনটি?", "হৃদপিণ্ড", "ত্বক", "যকৃৎ", "ফুসফুস", "B", "ত্বক মানবদেহের বৃহত্তম অঙ্গ।", "অ্যানাটমি", "ত্বক", "easy", "1"],
  ["প্রাপ্তবয়স্কের স্বাভাবিক নাড়ির গতি (প্রতি মিনিটে)?", "৪০-৫০", "৬০-১০০", "১২০-১৫০", "১৬০-১৮০", "B", "", "ফিজিওলজি", "কার্ডিওভাসকুলার", "medium", "1"],
];
const norm = (s: string) => s.toLowerCase().replace(/[\s_\-.:]/g, "");
const FIELD: Record<string, string[]> = {
  question: ["question", "প্রশ্ন"], a: ["optiona", "a", "ক"], b: ["optionb", "b", "খ"], c: ["optionc", "c", "গ"], d: ["optiond", "d", "ঘ"],
  correct: ["correctanswer", "correct", "answer", "ans", "সঠিকউত্তর", "উত্তর"], explanation: ["explanation", "ব্যাখ্যা"],
  subject: ["subject", "বিষয়"], topic: ["topic", "টপিক"], difficulty: ["difficultylevel", "difficulty", "level", "কাঠিন্য"], marks: ["marks", "mark", "নম্বর"],
};
const DIFF: Record<string, string> = { easy: "easy", সহজ: "easy", medium: "medium", মাঝারি: "medium", hard: "hard", কঠিন: "hard", "": "medium" };
const ANS: Record<string, string> = { a: "A", b: "B", c: "C", d: "D", "1": "A", "2": "B", "3": "C", "4": "D", ক: "A", খ: "B", গ: "C", ঘ: "D" };
const bnToEn = (s: string) => s.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c)));

type PRow = { n: number; q?: Omit<Ques, "id" | "exam_id" | "position">; errs: string[]; dup?: boolean };
function analyze(rows: string[][], existing: Set<string>): { items: PRow[]; fatal?: string } {
  if (rows.length < 2) return { items: [], fatal: "ফাইলে কোনো প্রশ্ন পাওয়া যায়নি।" };
  const hdr = rows[0].map((h) => norm(h));
  const col: Record<string, number> = {};
  for (const [k, names] of Object.entries(FIELD)) col[k] = hdr.findIndex((h) => names.map(norm).includes(h));
  const miss = ["question", "a", "b", "c", "d", "correct"].filter((k) => col[k] < 0);
  if (miss.length) { const LBL: Record<string, string> = { question: "Question", a: "Option A", b: "Option B", c: "Option C", d: "Option D", correct: "Correct Answer" };
  return { items: [], fatal: "এই কলামগুলো পাওয়া যায়নি: " + miss.map((k) => LBL[k]).join(", ") + "। টেমপ্লেটের মতো প্রথম সারিতে কলামের নাম দিন।" }; }
  const seen = new Set<string>(); const items: PRow[] = [];
  rows.slice(1).forEach((r, i) => {
    const g = (k: string) => (col[k] >= 0 ? (r[col[k]] ?? "").trim() : "");
    const errs: string[] = [];
    const question = g("question");
    if (question.length < 3) errs.push("প্রশ্ন ফাঁকা বা খুব ছোট");
    (["a", "b", "c", "d"] as const).forEach((k) => { if (!g(k)) errs.push(`Option ${k.toUpperCase()} ফাঁকা`); });
    const ans = ANS[bnToEn(g("correct")).toLowerCase()];
    if (!ans) errs.push("Correct Answer অবশ্যই A, B, C বা D হতে হবে");
    const diff = DIFF[g("difficulty").toLowerCase()];
    if (!diff) errs.push("Difficulty হবে easy, medium বা hard");
    const mk = g("marks") ? Number(bnToEn(g("marks"))) : 1;
    if (!(mk > 0 && mk <= 100)) errs.push("Marks সঠিক সংখ্যা নয়");
    const key = question.toLowerCase().replace(/\s+/g, " ");
    const dup = !!key && (seen.has(key) || existing.has(key));
    if (key) seen.add(key);
    items.push({ n: i + 2, errs, dup, q: errs.length ? undefined : { question, option_a: g("a"), option_b: g("b"), option_c: g("c"), option_d: g("d"), correct: ans, explanation: g("explanation") || null, subject: g("subject") || null, topic: g("topic") || null, difficulty: diff, marks: mk } });
  });
  return { items };
}

const CSS = `
.ma *{box-sizing:border-box}
.ma{font-family:'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif;background:#F6F1F5;min-height:100vh;color:#2A1E27;padding-bottom:60px}
.ma a{color:inherit;text-decoration:none}
.ma .top{background:#4A0029;color:#fff;position:sticky;top:0;z-index:10}
.ma .top .in{max-width:1000px;margin:0 auto;padding:0 20px;min-height:60px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ma .c{max-width:1000px;margin:0 auto;padding:18px 20px}
.ma .card{background:#fff;border-radius:16px;padding:18px;margin-bottom:14px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.ma .inp{width:100%;min-height:46px;border:1px solid #E0CCD8;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff;color:#2A1E27}
.ma textarea.inp{padding:10px 12px;min-height:90px;resize:vertical}
.ma .inp:focus{outline:2px solid #B0006D;outline-offset:1px}
.ma .pb{min-height:44px;padding:0 18px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.ma .pb:disabled{opacity:.55}
.ma .gb{min-height:38px;padding:0 12px;border-radius:10px;border:1px solid #E0CCD8;background:#fff;color:#2A1E27;font:inherit;font-size:14px;cursor:pointer}
.ma .gb.on{background:#B0006D;color:#fff;border-color:#B0006D}
.ma .gb.r{color:#B3261E}
.ma .fg{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
.ma .full{grid-column:1/-1}
@media(max-width:640px){.ma .fg{grid-template-columns:1fr}}
.ma label.f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600}
.ma label.f small{font-weight:400;color:#6B5863}
.ma .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.ma .bd{display:inline-block;font-size:12px;font-weight:600;padding:2px 10px;border-radius:999px;background:#F3EDF1;color:#6B5863}
.ma .bd.on{background:#E3F5E9;color:#1B7F3B}.ma .bd.bad{background:#FCE8E6;color:#B3261E}.ma .bd.warn{background:#FFF3D6;color:#8A4B00}
.ma .toast{position:fixed;left:50%;transform:translateX(-50%);bottom:22px;background:#2A1E27;color:#fff;padding:12px 18px;border-radius:12px;z-index:50;max-width:90vw}
.ma .toast.err{background:#B3261E}
.ma h2{margin:0 0 8px;font-size:20px}
.ma .mut{color:#6B5863;font-size:14px}
.ma .it{border-bottom:1px solid #F1E6ED;padding:12px 0}
.ma .it:last-child{border-bottom:0}
`;

const emptyExam = { title: "", exam_type: "model", topic: "", subject: "", course_name: "", description: "", duration_minutes: "30", negative_marking: "0", pass_marks: "", starts_at: "", ends_at: "", show_answers: "after_submit", max_attempts: "1", access: "free", price: "0", seo_title: "", seo_description: "", share_image_url: "" };
const toLocal = (d: string | null) => { if (!d) return ""; const x = new Date(d); const p = (n: number) => String(n).padStart(2, "0"); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`; };

export default function McqAdmin() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [tab, setTab] = useState<"exams" | "questions" | "bank" | "results" | "pay">("exams");
  useEffect(() => { const h = location.hash.slice(1); if (["exams", "questions", "bank", "results", "pay"].includes(h)) setTab(h as any); }, []);
  const [exams, setExams] = useState<Exam[]>([]);
  const [qc, setQc] = useState<Record<number, number>>({});
  const [toast, setToast] = useState<{ m: string; e?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  // exam form
  const [ef, setEf] = useState<Record<string, string>>(emptyExam); const [eid, setEid] = useState<number | null>(null); const [eOpen, setEOpen] = useState(false);
  // questions
  const [curExam, setCurExam] = useState<number | null>(null);
  const [ques, setQues] = useState<Ques[]>([]);
  const [qf, setQf] = useState<Record<string, string>>({ correct: "A", difficulty: "medium", marks: "1" }); const [qid, setQid] = useState<number | null>(null); const [qOpen, setQOpen] = useState(false);
  const [prev, setPrev] = useState<{ items: PRow[]; fatal?: string; file: string } | null>(null);
  // bank
  const [bank, setBank] = useState<Bank[]>([]); const [bf, setBf] = useState<Record<string, string>>({ correct: "A", difficulty: "medium", marks: "1" }); const [bid, setBid] = useState<number | null>(null); const [bOpen, setBOpen] = useState(false);
  const [bprev, setBprev] = useState<{ items: PRow[]; fatal?: string; file: string } | null>(null);
  const [bsub, setBsub] = useState(""); const [btop, setBtop] = useState(""); const [bq, setBq] = useState(""); const [pick, setPick] = useState<number[]>([]); const [rcount, setRcount] = useState("50");
  const [counts, setCounts] = useState<{ subject: string; total: number }[]>([]); const [tops, setTops] = useState<{ subject: string; name: string }[]>([]);
  const [page, setPage] = useState(0); const [dupOnly, setDupOnly] = useState(false); const [newName, setNewName] = useState("");
  const [grp, setGrp] = useState("নার্সিং টেকনিক্যাল");
  const [neg, setNeg] = useState("0");
  const [stats, setStats] = useState<any>(null);
  // results
  const [atts, setAtts] = useState<Att[]>([]); const [search, setSearch] = useState(""); const [merit, setMerit] = useState(true);

  const say = (m: string, e = false) => { setToast({ m, e }); setTimeout(() => setToast(null), 3200); };
  useEffect(() => { try { setToken(localStorage.getItem("bnj_token") || ""); } catch {} }, []);
  const logout = (m = "") => { setToken(""); try { localStorage.removeItem("bnj_token"); } catch {} if (m) say(m, true); };

  async function loadExams() {
    try {
      const d: Exam[] = await api("exams?select=*&is_auto=eq.false&order=created_at.desc", token).catch(() => api("exams?select=*&order=created_at.desc", token));
      setExams(d);
      const c: Record<number, number> = {};
      await Promise.all(d.map(async (x) => { c[x.id] = await countQ(x.id, token); }));
      setQc(c);
      if (curExam === null && d.length) setCurExam(d[0].id);
    } catch { logout("আবার লগইন করুন।"); }
  }
  useEffect(() => { if (token) loadExams(); }, [token]);

  async function loadQues() {
    if (!curExam) { setQues([]); return; }
    try { setQues(await api(`exam_questions?select=*&exam_id=eq.${curExam}&order=position.asc,id.asc&limit=5000`, token)); } catch { say("প্রশ্ন লোড হয়নি।", true); }
  }
  async function loadAtts() {
    if (!curExam) { setAtts([]); return; }
    try { setAtts(await api(`exam_attempts?select=id,candidate_name,mobile,email,started_at,submitted_at,status,total_questions,correct_count,wrong_count,unanswered_count,total_marks,obtained_marks,percentage,passed&exam_id=eq.${curExam}&order=started_at.desc&limit=5000`, token)); } catch { say("ফলাফল লোড হয়নি।", true); }
  }
  useEffect(() => { if (token && tab === "questions") { setPrev(null); loadQues(); } if (token && tab === "bank") loadBank(); if (token && tab === "results") { setStats(null); loadAtts(); } }, [token, tab, curExam]);

  async function login() {
    setBusy(true);
    try {
      const r = await fetch(`${sbUrl}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: sbKey, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
      const d = await r.json();
      if (!r.ok || !d.access_token) throw new Error();
      try { localStorage.setItem("bnj_token", d.access_token); } catch {}
      setToken(d.access_token); setPw("");
    } catch { say("ইমেইল বা পাসওয়ার্ড ভুল।", true); }
    setBusy(false);
  }

  // ---------- exams ----------
  function editExam(x: Exam | null) {
    setEid(x ? x.id : null);
    setEf(x ? { title: x.title, exam_type: x.exam_type || "model", topic: x.topic || "", subject: x.subject || "", course_name: (x as any).course_name || "", description: x.description || "", duration_minutes: String(x.duration_minutes), negative_marking: String(x.negative_marking), pass_marks: x.pass_marks === null ? "" : String(x.pass_marks), starts_at: toLocal(x.starts_at), ends_at: toLocal(x.ends_at), show_answers: x.show_answers, max_attempts: x.max_attempts === null ? "" : String(x.max_attempts), access: x.access, price: String(x.price), seo_title: (x as any).seo_title || "", seo_description: (x as any).seo_description || "", share_image_url: (x as any).share_image_url || "" } : emptyExam);
    setEOpen(true); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function uploadShare(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return say("শুধু JPG, PNG বা WebP ছবি দিন।", true);
    if (file.size > 5 * 1024 * 1024) return say("ছবি ৫ MB-এর কম হতে হবে।", true);
    setBusy(true);
    try {
      const name = `exam-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${file.type.split("/")[1].replace("jpeg", "jpg")}`;
      const r = await fetch(`${sbUrl}/storage/v1/object/news-images/${name}`, { method: "POST", headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": file.type }, body: file });
      if (!r.ok) throw new Error(await r.text());
      setEf((o: any) => ({ ...o, share_image_url: `${sbUrl}/storage/v1/object/public/news-images/${name}` }));
      say("ছবি আপলোড হয়েছে। এবার পরীক্ষা সংরক্ষণ করুন।");
    } catch { say("আপলোড হয়নি। Supabase-এ site_updates.sql চালানো হয়েছে কি? অথবা ছবির লিংক দিন।", true); }
    setBusy(false);
  }
  async function saveExam() {
    if (ef.title.trim().length < 3) return say("পরীক্ষার নাম লিখুন (কমপক্ষে ৩ অক্ষর)।", true);
    const dur = Number(ef.duration_minutes); if (!(dur >= 1 && dur <= 600)) return say("সময় ১ থেকে ৬০০ মিনিটের মধ্যে দিন।", true);
    const neg = Number(ef.negative_marking || 0); if (!(neg >= 0 && neg <= 1)) return say("নেগেটিভ মার্কিং ০ থেকে ১ এর মধ্যে দিন।", true);
    const body = { title: ef.title.trim(), exam_type: ef.exam_type || "model", topic: ef.topic.trim() || null, subject: ef.subject.trim() || null, course_name: (ef as any).course_name?.trim() || null, description: ef.description.trim() || null, duration_minutes: dur, negative_marking: neg, pass_marks: ef.pass_marks === "" ? null : Number(ef.pass_marks), starts_at: ef.starts_at ? new Date(ef.starts_at).toISOString() : null, ends_at: ef.ends_at ? new Date(ef.ends_at).toISOString() : null, show_answers: ef.show_answers, max_attempts: ef.max_attempts === "" ? null : Number(ef.max_attempts), access: ef.access, price: Number(ef.price || 0), seo_title: (ef as any).seo_title?.trim() || null, seo_description: (ef as any).seo_description?.trim() || null, share_image_url: (ef as any).share_image_url?.trim() || null };
    setBusy(true);
    try {
      const wr = (b: any) => eid ? api(`exams?id=eq.${eid}`, token, { method: "PATCH", body: JSON.stringify(b), headers: { Prefer: "return=minimal" } }) : api("exams", token, { method: "POST", body: JSON.stringify(b), headers: { Prefer: "return=minimal" } });
      try { await wr(body); } catch (e: any) {
        if (!/PGRST204|column|seo_title|seo_description|share_image_url|course_name/.test(String(e?.message))) throw e;
        const { seo_title, seo_description, share_image_url, course_name, ...b2 } = body as any; await wr(b2);
        say("সংরক্ষণ হয়েছে, কিন্তু SEO তথ্য সংরক্ষণ হয়নি। Supabase-এ seo_update.sql ও exam_share.sql চালান।", true); setEOpen(false); setEid(null); await loadExams(); setBusy(false); return;
      }
      say("সংরক্ষণ হয়েছে।"); setEOpen(false); setEid(null); await loadExams();
    } catch { say("সংরক্ষণ করা যায়নি। তারিখ ও সংখ্যাগুলো দেখুন।", true); }
    setBusy(false);
  }
  async function toggleExam(x: Exam) {
    if (!x.is_published && !qc[x.id]) return say("আগে কিছু প্রশ্ন যোগ করুন।", true);
    try { await api(`exams?id=eq.${x.id}`, token, { method: "PATCH", body: JSON.stringify({ is_published: !x.is_published }), headers: { Prefer: "return=minimal" } }); say(x.is_published ? "লুকানো হয়েছে।" : "প্রকাশ হয়েছে।"); loadExams(); } catch { say("বদলানো যায়নি।", true); }
  }
  async function delExam(x: Exam) {
    if (!window.confirm(`"${x.title}" মুছবেন? এর সব প্রশ্ন ও পরীক্ষার্থীদের ফলাফলও মুছে যাবে। ফেরানো যাবে না।`)) return;
    try { await api(`exams?id=eq.${x.id}`, token, { method: "DELETE" }); say("মুছে ফেলা হয়েছে।"); if (curExam === x.id) setCurExam(null); loadExams(); } catch { say("মুছা যায়নি।", true); }
  }

  // ---------- questions ----------
  function editQ(x: Ques | null) {
    setQid(x ? x.id : null);
    setQf(x ? { question: x.question, option_a: x.option_a, option_b: x.option_b, option_c: x.option_c, option_d: x.option_d, correct: x.correct, explanation: x.explanation || "", subject: x.subject || "", topic: x.topic || "", difficulty: x.difficulty, marks: String(x.marks) } : { correct: "A", difficulty: "medium", marks: "1" });
    setQOpen(true); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function saveQ() {
    if (!curExam) return;
    const g = (k: string) => (qf[k] || "").trim();
    if (g("question").length < 3 || !g("option_a") || !g("option_b") || !g("option_c") || !g("option_d")) return say("প্রশ্ন ও চারটি অপশন লিখুন।", true);
    const mk = Number(g("marks") || 1); if (!(mk > 0)) return say("নম্বর সঠিক নয়।", true);
    const body = { question: g("question"), option_a: g("option_a"), option_b: g("option_b"), option_c: g("option_c"), option_d: g("option_d"), correct: g("correct") || "A", explanation: g("explanation") || null, subject: g("subject") || null, topic: g("topic") || null, difficulty: g("difficulty") || "medium", marks: mk };
    setBusy(true);
    try {
      if (qid) await api(`exam_questions?id=eq.${qid}`, token, { method: "PATCH", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      else await api("exam_questions", token, { method: "POST", body: JSON.stringify({ ...body, exam_id: curExam, position: (ques.reduce((m, x) => Math.max(m, x.position), 0) || 0) + 1 }), headers: { Prefer: "return=minimal" } });
      say("সংরক্ষণ হয়েছে।"); setQOpen(false); setQid(null); await loadQues(); loadExams();
    } catch { say("সংরক্ষণ করা যায়নি।", true); }
    setBusy(false);
  }
  async function delQ(x: Ques) {
    if (!window.confirm("এই প্রশ্নটি মুছবেন?")) return;
    try { await api(`exam_questions?id=eq.${x.id}`, token, { method: "DELETE" }); await loadQues(); loadExams(); } catch { say("মুছা যায়নি।", true); }
  }


  // ---------- question bank ----------
  async function loadBank() {
    try {
      const c = (await rpc<any[]>("mcq_bank_counts", {}, token)) || []; setCounts(c);
      setNeg(String((await rpc<number>("mcq_bank_negative", {}, token)) ?? 0));
      setTops((await api("mcq_topics?select=subject,name&order=name", token)) || []);
      if (dupOnly) { setBank((await rpc<Bank[]>("admin_bank_duplicates", {}, token)) || []); return; }
      let q = `question_bank?select=*&order=id.desc&limit=50&offset=${page * 50}`;
      if (bsub) q += `&subject=eq.${encodeURIComponent(bsub)}`;
      if (btop) q += `&topic=eq.${encodeURIComponent(btop)}`;
      if (bq.trim()) q += `&question=ilike.${encodeURIComponent(`*${bq.trim()}*`)}`;
      setBank(await api(q, token));
    } catch { say("প্রশ্নব্যাংক লোড হয়নি। mcq_bank_exam.sql চালানো হয়েছে কি?", true); }
  }
  useEffect(() => { if (!token || tab !== "bank") return; const t = setTimeout(loadBank, 300); return () => clearTimeout(t); }, [bsub, btop, bq, page, dupOnly]);
  async function saveNeg() {
    const n = Number(neg.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))));
    if (!neg.trim() || !(n >= 0 && n <= 1)) return say("০ থেকে ১ এর মধ্যে সংখ্যা দিন।", true);
    try { await api("mcq_bank_settings?id=eq.1", token, { method: "PATCH", body: JSON.stringify({ negative_marking: n }), headers: { Prefer: "return=minimal" } }); setNeg(String(n)); say("নেগেটিভ মার্ক সংরক্ষণ হয়েছে।"); }
    catch { say("সংরক্ষণ করা যায়নি। mcq_bank_exam.sql চালানো হয়েছে কি?", true); }
  }
  async function addName() {
    const n = newName.trim(); if (!n) return;
    try { await api(bsub ? "mcq_topics" : "mcq_subjects", token, { method: "POST", body: JSON.stringify(bsub ? { subject: bsub, name: n } : { name: n, grp }), headers: { Prefer: "return=minimal" } }); setNewName(""); await loadBank(); }
    catch { say("যোগ করা যায়নি (আগে থেকে থাকতে পারে)।", true); }
  }
  async function delName() {
    if (!bsub || !window.confirm("তালিকা থেকে সরাবেন? প্রশ্ন মুছবে না।")) return;
    try { await api(btop ? `mcq_topics?subject=eq.${encodeURIComponent(bsub)}&name=eq.${encodeURIComponent(btop)}` : `mcq_subjects?name=eq.${encodeURIComponent(bsub)}`, token, { method: "DELETE" }); if (btop) setBtop(""); else setBsub(""); await loadBank(); }
    catch { say("সরানো যায়নি।", true); }
  }
  function editB(x: Bank | null) {
    setBid(x ? x.id : null);
    setBf(x ? { question: x.question, option_a: x.option_a, option_b: x.option_b, option_c: x.option_c, option_d: x.option_d, correct: x.correct, explanation: x.explanation || "", subject: x.subject || "", topic: x.topic || "", difficulty: x.difficulty, marks: String(x.marks) } : { correct: "A", difficulty: "medium", marks: "1" });
    setBOpen(true); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function saveB() {
    const g = (k: string) => (bf[k] || "").trim();
    if (g("question").length < 3 || !g("option_a") || !g("option_b") || !g("option_c") || !g("option_d")) return say("প্রশ্ন ও চারটি অপশন লিখুন।", true);
    const mk = Number(g("marks") || 1); if (!(mk > 0)) return say("নম্বর সঠিক নয়।", true);
    const body = { question: g("question"), option_a: g("option_a"), option_b: g("option_b"), option_c: g("option_c"), option_d: g("option_d"), correct: g("correct") || "A", explanation: g("explanation") || null, subject: g("subject") || null, topic: g("topic") || null, difficulty: g("difficulty") || "medium", marks: mk };
    setBusy(true);
    try {
      if (bid) await api(`question_bank?id=eq.${bid}`, token, { method: "PATCH", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      else await api("question_bank", token, { method: "POST", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      say("সংরক্ষণ হয়েছে।"); setBOpen(false); setBid(null); await loadBank();
    } catch { say("সংরক্ষণ করা যায়নি।", true); }
    setBusy(false);
  }
  async function delB(x: Bank) {
    if (!window.confirm("ব্যাংক থেকে এই প্রশ্নটি মুছবেন? (যেসব পরীক্ষায় আগে যোগ হয়েছে সেখানে থেকে যাবে)")) return;
    try { await api(`question_bank?id=eq.${x.id}`, token, { method: "DELETE" }); setPick((p) => p.filter((i) => i !== x.id)); await loadBank(); } catch { say("মুছা যায়নি।", true); }
  }
  async function onBankFile(f: File | undefined) {
    if (!f) return;
    setBusy(true); setBprev(null);
    try {
      let rows: string[][];
      if (/\.(xlsx|xls)$/i.test(f.name)) {
        const X = await loadXLSX();
        const wb = X.read(await f.arrayBuffer(), { type: "array" });
        rows = (X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "", raw: false }) as any[][]).map((r) => r.map((c) => String(c ?? "")));
        rows = rows.filter((r) => r.some((x) => x.trim() !== ""));
      } else if (/\.json$/i.test(f.name)) {
        const d = JSON.parse((await f.text()).replace(/^\uFEFF/, ""));
        const keys: string[] = Array.from(new Set<string>(d.flatMap((o: any) => Object.keys(o))));
        rows = [keys, ...d.map((o: any) => keys.map((k) => String(o[k] ?? "")))];
      } else rows = parseCSV(await f.text());
      const res = analyze(rows, new Set());
      const qs = res.items.filter((i) => i.q).map((i) => i.q!.question); const have = new Set<string>();
      for (let i = 0; i < qs.length; i += 500) ((await rpc<string[]>("admin_bank_existing", { p_questions: qs.slice(i, i + 500) }, token)) || []).forEach((q) => have.add(q));
      res.items.forEach((i) => { if (i.q && have.has(i.q.question)) i.dup = true; });
      setBprev({ ...res, file: f.name });
    } catch { say("ফাইল পড়া যায়নি। CSV, XLSX বা JSON ফাইল দিন।", true); }
    setBusy(false);
  }
  async function confirmBankImport() {
    if (!bprev) return;
    const ok = bprev.items.filter((x) => x.q && !x.dup);
    if (!ok.length) return say("যোগ করার মতো বৈধ প্রশ্ন নেই।", true);
    setBusy(true);
    try {
      for (let i = 0; i < ok.length; i += 200) await api("question_bank", token, { method: "POST", body: JSON.stringify(ok.slice(i, i + 200).map((x) => x.q!)), headers: { Prefer: "return=minimal" } });
      say(`${bn(ok.length)}টি প্রশ্ন পাঠানো হয়েছে। ডুপ্লিকেট থাকলে বাদ গেছে।`); setBprev(null); await loadBank();
    } catch { say("আমদানি মাঝপথে থেমেছে। তালিকা দেখে আবার চেষ্টা করুন।", true); await loadBank(); }
    setBusy(false);
  }
  const bankList = bank;
  const bankSubs = counts.map((c) => c.subject);
  const bankTops = Array.from(new Set([...tops.filter((t) => t.subject === bsub).map((t) => t.name), ...bank.filter((x) => x.subject === bsub).map((x) => x.topic).filter(Boolean) as string[]])).sort();
  const bankTotal = counts.reduce((n, c) => n + Number(c.total), 0);
  async function addToExam(mode: "picked" | "random") {
    if (!curExam) return say("আগে কোন পরীক্ষায় যোগ করবেন তা বেছে নিন।", true);
    if (mode === "picked" && !pick.length) return say("কোনো প্রশ্ন টিক দেওয়া হয়নি।", true);
    setBusy(true);
    try {
      const n = await rpc<number>("admin_add_bank_questions", mode === "picked" ? { p_exam: curExam, p_ids: pick } : { p_exam: curExam, p_subject: bsub || null, p_topic: btop || null, p_count: Math.max(1, Number(rcount) || 10) }, token);
      say(`${bn(n)}টি প্রশ্ন পরীক্ষায় যোগ হয়েছে।`); setPick([]); loadExams();
    } catch (e) { say(errText(e) === "সংযোগে সমস্যা হয়েছে। ইন্টারনেট দেখে আবার চেষ্টা করুন।" ? "যোগ করা যায়নি। mcq_upgrade.sql চালানো হয়েছে কি?" : errText(e), true); }
    setBusy(false);
  }

  // ---------- stats ----------
  async function loadStats() {
    if (!curExam) return;
    try { setStats(await rpc<any>("admin_exam_stats", { p_exam: curExam }, token)); } catch { say("পরিসংখ্যান লোড হয়নি।", true); }
  }

  async function onFile(f: File | undefined) {
    if (!f || !curExam) return;
    setBusy(true); setPrev(null);
    try {
      let rows: string[][];
      if (/\.(xlsx|xls)$/i.test(f.name)) {
        const X = await loadXLSX();
        const wb = X.read(await f.arrayBuffer(), { type: "array" });
        rows = (X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "", raw: false }) as any[][]).map((r) => r.map((c) => String(c ?? "")));
        rows = rows.filter((r) => r.some((x) => x.trim() !== ""));
      } else rows = parseCSV(await f.text());
      const ex = new Set(ques.map((x) => x.question.toLowerCase().replace(/\s+/g, " ")));
      setPrev({ ...analyze(rows, ex), file: f.name });
    } catch { say("ফাইল পড়া যায়নি। CSV বা XLSX ফাইল দিন (Excel ফাইলের জন্য ইন্টারনেট লাগবে)।", true); }
    setBusy(false);
  }
  async function confirmImport() {
    if (!prev || !curExam) return;
    const ok = prev.items.filter((x) => x.q && !x.dup);
    if (!ok.length) return say("যোগ করার মতো বৈধ প্রশ্ন নেই।", true);
    setBusy(true);
    try {
      let pos = ques.reduce((m, x) => Math.max(m, x.position), 0);
      for (let i = 0; i < ok.length; i += 200) {
        const chunk = ok.slice(i, i + 200).map((x) => ({ ...x.q!, exam_id: curExam, position: ++pos }));
        await api("exam_questions", token, { method: "POST", body: JSON.stringify(chunk), headers: { Prefer: "return=minimal" } });
      }
      say(`${bn(ok.length)}টি প্রশ্ন যোগ হয়েছে।`); setPrev(null); await loadQues(); loadExams();
    } catch { say("আমদানি মাঝপথে থেমেছে। প্রশ্নের তালিকা দেখে আবার চেষ্টা করুন।", true); await loadQues(); }
    setBusy(false);
  }
  const tplCSV = () => download("mcq-template.csv", new Blob([toCSV([HEAD, ...SAMPLE])], { type: "text/csv;charset=utf-8" }));
  async function tplXLSX() {
    try { const X = await loadXLSX(); const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([HEAD, ...SAMPLE]), "MCQ"); download("mcq-template.xlsx", new Blob([X.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" })); } catch { say("Excel টেমপ্লেট বানানো যায়নি। ইন্টারনেট দেখুন বা CSV নিন।", true); }
  }

  // ---------- results ----------
  const secs = (a: Att) => (a.submitted_at ? (new Date(a.submitted_at).getTime() - new Date(a.started_at).getTime()) / 1000 : 0);
  const list = (() => {
    let l = atts.filter((a) => !search.trim() || (a.candidate_name + " " + a.mobile).toLowerCase().includes(search.trim().toLowerCase()));
    if (merit) l = l.filter((a) => a.status === "submitted").sort((x, y) => (y.obtained_marks ?? 0) - (x.obtained_marks ?? 0) || secs(x) - secs(y));
    return l;
  })();
  const rowsOut = () => [["ক্রম", "নাম", "মোবাইল", "ইমেইল", "প্রাপ্ত নম্বর", "মোট নম্বর", "শতকরা", "সঠিক", "ভুল", "বাকি", "অবস্থা", "সময় (মিনিট)", "জমার সময়"], ...list.map((a, i) => [merit ? i + 1 : "", a.candidate_name, a.mobile, a.email || "", a.obtained_marks ?? "", a.total_marks ?? "", a.percentage ?? "", a.correct_count ?? "", a.wrong_count ?? "", a.unanswered_count ?? "", a.passed === null ? "" : a.passed ? "উত্তীর্ণ" : "অনুত্তীর্ণ", a.submitted_at ? Math.round(secs(a) / 6) / 10 : "", a.submitted_at || ""])];
  const exportCSV = () => download("results.csv", new Blob([toCSV(rowsOut())], { type: "text/csv;charset=utf-8" }));
  async function exportXLSX() {
    try { const X = await loadXLSX(); const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(rowsOut()), "Results"); download("results.xlsx", new Blob([X.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" })); } catch { say("Excel বানানো যায়নি। CSV নিন।", true); }
  }

  const head = (<><style>{CSS}</style></>);
  const Toast = toast ? <div className={toast.e ? "toast err" : "toast"}>{toast.m}</div> : null;

  if (!token) return (
    <div className="ma">{head}
      <div className="c" style={{ maxWidth: 420, paddingTop: 50 }}><div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h2>MCQ অ্যাডমিন লগইন</h2>
        <input className="inp" type="email" placeholder="ইমেইল" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="inp" type="password" placeholder="পাসওয়ার্ড" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} />
        <button className="pb" disabled={busy} onClick={login}>{busy ? "অপেক্ষা করুন..." : "লগইন"}</button>
      </div></div>{Toast}</div>
  );

  const cur = exams.find((x) => x.id === curExam);
  const Picker = (
    <div className="card"><label className="f">পরীক্ষা বেছে নিন
      <select className="inp" value={curExam ?? ""} onChange={(e) => setCurExam(Number(e.target.value) || null)}>
        <option value="">— বেছে নিন —</option>{exams.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
      </select></label></div>
  );
  const F = (k: string, l: string, o: { t?: string; area?: boolean; hint?: string; full?: boolean } = {}) => (
    <label className={o.full || o.area ? "f full" : "f"}><span>{l}</span>
      {o.area ? <textarea className="inp" value={ef[k] ?? ""} onChange={(e) => setEf({ ...ef, [k]: e.target.value })} /> : <input className="inp" type={o.t || "text"} value={ef[k] ?? ""} onChange={(e) => setEf({ ...ef, [k]: e.target.value })} />}
      {o.hint && <small>{o.hint}</small>}</label>
  );
  const Q = (k: string, l: string, area = false) => (
    <label className={area ? "f full" : "f"}><span>{l}</span>
      {area ? <textarea className="inp" value={qf[k] ?? ""} onChange={(e) => setQf({ ...qf, [k]: e.target.value })} /> : <input className="inp" value={qf[k] ?? ""} onChange={(e) => setQf({ ...qf, [k]: e.target.value })} />}</label>
  );

  return (
    <div className="ma">{head}
      <div className="top"><div className="in"><b style={{ fontSize: 18 }}>MCQ অ্যাডমিন</b>
        <div className="row"><a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B", display: "inline-flex", alignItems: "center" }} href="/admin">ড্যাশবোর্ড</a><a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B", display: "inline-flex", alignItems: "center" }} href="/admin/content">কনটেন্ট প্যানেল</a><a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B", display: "inline-flex", alignItems: "center" }} href="/admin/ads">বিজ্ঞাপন</a><a className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B", display: "inline-flex", alignItems: "center" }} href="/admin/demos">ডেমো</a><button className="gb" style={{ background: "transparent", color: "#fff", borderColor: "#7A2D5B" }} onClick={() => logout()}>লগআউট</button></div></div></div>
      <div className="c">
        <div className="row" style={{ marginBottom: 14 }}>
          {([["exams", "পরীক্ষা"], ["questions", "প্রশ্ন"], ["bank", "প্রশ্নব্যাংক"], ["results", "ফলাফল ও মেধা তালিকা"], ["pay", "পেমেন্ট"]] as const).map(([k, l]) => <button key={k} className={tab === k ? "gb on" : "gb"} onClick={() => setTab(k)}>{l}</button>)}
        </div>

        {tab === "pay" && <Payments token={token} />}

        {tab === "exams" && (<>
          <button className="pb" style={{ marginBottom: 14 }} onClick={() => editExam(null)}>+ নতুন পরীক্ষা</button>
          {eOpen && <div className="card"><h2>{eid ? "পরীক্ষা সম্পাদনা" : "নতুন পরীক্ষা"}</h2>
            <div className="fg">
              {F("title", "পরীক্ষার নাম *", { full: true })}<label className="f"><span>পরীক্ষার ধরন *</span><select className="inp" value={ef.exam_type} onChange={(e) => setEf({ ...ef, exam_type: e.target.value })}>{MAIN_TYPES.map((k) => <option key={k} value={k}>{TYPE_LABEL[k]}</option>)}<option value="topic">{TYPE_LABEL.topic}</option></select></label>{F("course_name", "কোর্সের নাম", { hint: "শেয়ার প্রিভিউতে দেখাবে; যেমন: Staff Nurse Recruitment Preparation" })}{F("subject", "বিষয়", { hint: ef.exam_type === "model" ? "মডেল টেস্টে একাধিক বিষয়ের প্রশ্ন থাকতে পারে; ফাঁকা রাখতে পারেন" : "" })}{ef.exam_type === "topic" && F("topic", "টপিক")}{F("duration_minutes", "সময় (মিনিট) *", { t: "number" })}
              {F("description", "সংক্ষিপ্ত বিবরণ", { area: true })}{F("seo_title", "SEO টাইটেল (ঐচ্ছিক)", { full: true })}{F("seo_description", "SEO ডিসক্রিপশন (ঐচ্ছিক)", { area: true })}{F("share_image_url", "শেয়ার ছবির লিংক (ঐচ্ছিক)", { full: true, hint: "ফাঁকা রাখলে স্বয়ংক্রিয় ছবি তৈরি হবে। নিচে থেকে নিজের ছবি আপলোড করতে পারেন (১২০০×৬৩০ ভালো)" })}<label className="f full"><span>শেয়ার ছবি আপলোড (JPG/PNG/WebP)</span><input className="inp" style={{ paddingTop: 9 }} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { uploadShare(e.target.files?.[0]); e.target.value = ""; }} />{(ef as any).share_image_url && <img src={(ef as any).share_image_url} alt="" style={{ marginTop: 8, maxWidth: "100%", maxHeight: 160, borderRadius: 10, objectFit: "contain" }} />}</label>
              {F("negative_marking", "নেগেটিভ মার্কিং", { t: "number", hint: "প্রতি ভুল উত্তরে প্রশ্নের নম্বরের কত অংশ কাটা যাবে। ০ = কাটা নেই, ০.২৫ = এক-চতুর্থাংশ" })}
              {F("pass_marks", "পাস নম্বর (ঐচ্ছিক)", { t: "number" })}
              {F("starts_at", "শুরুর সময় (ঐচ্ছিক)", { t: "datetime-local" })}{F("ends_at", "শেষ সময় (ঐচ্ছিক)", { t: "datetime-local", hint: "এই সময়ের পর কেউ শুরু বা চালিয়ে যেতে পারবে না" })}
              {F("max_attempts", "প্রতি মোবাইলে কতবার দিতে পারবে", { t: "number", hint: "ফাঁকা = যতবার খুশি" })}
              <label className="f"><span>উত্তর ও ব্যাখ্যা কখন দেখাবে</span><select className="inp" value={ef.show_answers} onChange={(e) => setEf({ ...ef, show_answers: e.target.value })}><option value="after_submit">জমা দেওয়ার সঙ্গে সঙ্গে</option><option value="after_close">পরীক্ষার শেষ সময়ের পর</option><option value="never">দেখাবে না</option></select></label>
              <label className="f"><span>ফ্রি / পেইড</span><select className="inp" value={ef.access} onChange={(e) => setEf({ ...ef, access: e.target.value })}><option value="free">বিনামূল্যে</option><option value="paid">পেইড (এখন চালু নেই)</option></select></label>
              {ef.access === "paid" && F("price", "মূল্য (টাকা)", { t: "number" })}
            </div>
            <div className="row"><button className="pb" disabled={busy} onClick={saveExam}>{busy ? "..." : "সংরক্ষণ করুন"}</button><button className="gb" onClick={() => setEOpen(false)}>বাতিল</button></div></div>}
          <div className="card"><h2>সব পরীক্ষা ({bn(exams.length)})</h2>
            {exams.map((x) => <div key={x.id} className="it">
              <div style={{ fontWeight: 700, fontSize: 17 }}>{x.title}</div>
              <div className="mut" style={{ margin: "3px 0 8px" }}><span className="bd warn">{TYPE_LABEL[x.exam_type] || "পরীক্ষা"}</span> <span className={x.is_published ? "bd on" : "bd"}>{x.is_published ? "প্রকাশিত" : "লুকানো"}</span> {bn(qc[x.id] ?? 0)}টি প্রশ্ন · {bn(x.duration_minutes)} মিনিট{x.negative_marking > 0 ? ` · নেগেটিভ ${bn(x.negative_marking)}` : ""}{x.subject ? ` · ${x.subject}` : ""}{x.topic ? ` › ${x.topic}` : ""}{x.ends_at ? ` · শেষ ${fmtDT(x.ends_at)}` : ""}</div>
              <div className="row"><button className="gb" onClick={() => editExam(x)}>সম্পাদনা</button><button className="gb" onClick={() => { setCurExam(x.id); setTab("questions"); }}>প্রশ্ন</button><button className="gb" onClick={() => { setCurExam(x.id); setTab("results"); }}>ফলাফল</button><button className="gb" onClick={() => toggleExam(x)}>{x.is_published ? "লুকান" : "প্রকাশ করুন"}</button><button className="gb r" onClick={() => delExam(x)}>মুছুন</button></div></div>)}
            {exams.length === 0 && <p className="mut">এখনো কোনো পরীক্ষা নেই। "+ নতুন পরীক্ষা" চাপুন।</p>}</div>
        </>)}

        {tab === "questions" && (<>
          {Picker}
          {cur && (<>
            <div className="row" style={{ marginBottom: 14 }}><button className="pb" onClick={() => editQ(null)}>+ প্রশ্ন যোগ</button></div>
            {qOpen && <div className="card"><h2>{qid ? "প্রশ্ন সম্পাদনা" : "নতুন প্রশ্ন"}</h2><div className="fg">
              {Q("question", "প্রশ্ন *", true)}{Q("option_a", "অপশন A *")}{Q("option_b", "অপশন B *")}{Q("option_c", "অপশন C *")}{Q("option_d", "অপশন D *")}
              <label className="f"><span>সঠিক উত্তর *</span><select className="inp" value={qf.correct} onChange={(e) => setQf({ ...qf, correct: e.target.value })}>{["A", "B", "C", "D"].map((k) => <option key={k}>{k}</option>)}</select></label>
              <label className="f"><span>কঠিনতা</span><select className="inp" value={qf.difficulty} onChange={(e) => setQf({ ...qf, difficulty: e.target.value })}><option value="easy">সহজ</option><option value="medium">মাঝারি</option><option value="hard">কঠিন</option></select></label>
              {Q("subject", "বিষয়")}{Q("topic", "টপিক")}{Q("marks", "নম্বর")}{Q("explanation", "ব্যাখ্যা", true)}</div>
              <div className="row"><button className="pb" disabled={busy} onClick={saveQ}>{busy ? "..." : "সংরক্ষণ করুন"}</button><button className="gb" onClick={() => setQOpen(false)}>বাতিল</button></div></div>}

            <div className="card"><h2>CSV / Excel থেকে অনেক প্রশ্ন একসাথে যোগ</h2>
              <p className="mut" style={{ margin: "0 0 10px" }}>কলাম: Question, Option A–D, Correct Answer (A/B/C/D), Explanation, Subject, Topic, Difficulty Level (easy/medium/hard), Marks (ঐচ্ছিক)। ফাইল বেছে নিলে আগে প্রিভিউ দেখাবে, আপনি নিশ্চিত না করলে কিছু সংরক্ষণ হবে না।</p>
              <div className="row" style={{ marginBottom: 10 }}><button className="gb" onClick={tplCSV}>CSV টেমপ্লেট</button><button className="gb" onClick={tplXLSX}>Excel টেমপ্লেট</button></div>
              <input className="inp" style={{ paddingTop: 9 }} type="file" accept=".csv,.xlsx,.xls,text/csv" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
              {prev && <div style={{ marginTop: 12 }}>
                {prev.fatal ? <p style={{ color: "#B3261E" }}>{prev.fatal}</p> : (() => {
                  const okN = prev.items.filter((x) => x.q && !x.dup).length, errN = prev.items.filter((x) => x.errs.length).length, dupN = prev.items.filter((x) => x.dup && !x.errs.length).length;
                  return (<>
                    <p style={{ margin: "0 0 8px" }}><b>{prev.file}</b>: মোট {bn(prev.items.length)} সারি · <span style={{ color: "#1B7F3B" }}>বৈধ {bn(okN)}</span> · <span style={{ color: "#B3261E" }}>ত্রুটি {bn(errN)}</span> · <span style={{ color: "#8A4B00" }}>ডুপ্লিকেট {bn(dupN)}</span></p>
                    {prev.items.filter((x) => x.errs.length || x.dup).slice(0, 60).map((x) => <div key={x.n} className="it" style={{ fontSize: 14 }}>সারি {bn(x.n)}: {x.errs.length ? <span className="bd bad">{x.errs.join(", ")}</span> : <span className="bd warn">ডুপ্লিকেট প্রশ্ন, বাদ যাবে</span>}</div>)}
                    {prev.items.filter((x) => x.q && !x.dup).slice(0, 5).map((x) => <div key={x.n} className="it" style={{ fontSize: 14 }}><b>সারি {bn(x.n)}:</b> {x.q!.question} <span className="bd on">উত্তর {x.q!.correct}</span></div>)}
                    <p className="mut">ত্রুটি ও ডুপ্লিকেট বাদ দিয়ে শুধু বৈধ প্রশ্ন যোগ হবে।</p>
                    <div className="row"><button className="pb" disabled={busy || !okN} onClick={confirmImport}>{busy ? "যোগ হচ্ছে..." : `${bn(okN)}টি প্রশ্ন যোগ করুন`}</button><button className="gb" onClick={() => setPrev(null)}>বাতিল</button></div></>);
                })()}</div>}
            </div>

            <div className="card"><h2>প্রশ্ন ({bn(ques.length)})</h2>
              {ques.map((x, i) => <div key={x.id} className="it"><div style={{ fontWeight: 600 }}>{bn(i + 1)}. {x.question}</div>
                <div className="mut" style={{ margin: "3px 0 8px" }}>উত্তর: {x.correct} · {bn(x.marks)} নম্বর{x.subject ? ` · ${x.subject}` : ""}{x.topic ? ` › ${x.topic}` : ""}</div>
                <div className="row"><button className="gb" onClick={() => editQ(x)}>সম্পাদনা</button><button className="gb r" onClick={() => delQ(x)}>মুছুন</button></div></div>)}
              {ques.length === 0 && <p className="mut">এখনো কোনো প্রশ্ন নেই।</p>}</div>
          </>)}
        </>)}


        {tab === "bank" && (<>
          <div className="row" style={{ marginBottom: 14 }}><button className="pb" onClick={() => editB(null)}>+ ব্যাংকে প্রশ্ন যোগ</button></div>
          {bOpen && <div className="card"><h2>{bid ? "ব্যাংকের প্রশ্ন সম্পাদনা" : "ব্যাংকে নতুন প্রশ্ন"}</h2><div className="fg">
            {(["question", "option_a", "option_b", "option_c", "option_d"] as const).map((k) => <label key={k} className={k === "question" ? "f full" : "f"}><span>{k === "question" ? "প্রশ্ন *" : `অপশন ${k.slice(-1).toUpperCase()} *`}</span>{k === "question" ? <textarea className="inp" value={bf[k] ?? ""} onChange={(e) => setBf({ ...bf, [k]: e.target.value })} /> : <input className="inp" value={bf[k] ?? ""} onChange={(e) => setBf({ ...bf, [k]: e.target.value })} />}</label>)}
            <label className="f"><span>সঠিক উত্তর *</span><select className="inp" value={bf.correct} onChange={(e) => setBf({ ...bf, correct: e.target.value })}>{["A", "B", "C", "D"].map((k) => <option key={k}>{k}</option>)}</select></label>
            <label className="f"><span>কঠিনতা</span><select className="inp" value={bf.difficulty} onChange={(e) => setBf({ ...bf, difficulty: e.target.value })}><option value="easy">সহজ</option><option value="medium">মাঝারি</option><option value="hard">কঠিন</option></select></label>
            {(["subject", "topic", "marks"] as const).map((k) => <label key={k} className="f"><span>{k === "subject" ? "বিষয়" : k === "topic" ? "টপিক" : "নম্বর"}</span><input className="inp" value={bf[k] ?? ""} onChange={(e) => setBf({ ...bf, [k]: e.target.value })} /></label>)}
            <label className="f full"><span>ব্যাখ্যা</span><textarea className="inp" value={bf.explanation ?? ""} onChange={(e) => setBf({ ...bf, explanation: e.target.value })} /></label></div>
            <div className="row"><button className="pb" disabled={busy} onClick={saveB}>{busy ? "..." : "সংরক্ষণ করুন"}</button><button className="gb" onClick={() => setBOpen(false)}>বাতিল</button></div></div>}

          <div className="card"><h2>বিষয়ভিত্তিক ও মডেল টেস্টের নেগেটিভ মার্ক</h2>
            <p className="mut" style={{ margin: "0 0 10px" }}>প্রতি ভুল উত্তরে কত নম্বর কাটা যাবে (যেমন 0.25 বা 0.5)। 0 দিলে নেগেটিভ মার্ক থাকবে না।</p>
            <div className="row"><input className="inp" style={{ width: 120 }} inputMode="decimal" value={neg} onChange={(e) => setNeg(e.target.value)} aria-label="নেগেটিভ মার্ক" /><button className="pb" onClick={saveNeg}>সংরক্ষণ</button></div></div>

          <div className="card"><h2>CSV / Excel / JSON থেকে ব্যাংকে একসাথে যোগ</h2>
            <p className="mut" style={{ margin: "0 0 10px" }}>পরীক্ষার প্রশ্ন আমদানির মতোই একই কলাম ও টেমপ্লেট। প্রিভিউ দেখে নিশ্চিত করলে তবেই সংরক্ষণ হবে। Topic কলামে টপিকের নাম দিন (যেমন সমাস, সন্ধি, Voice), প্রশ্ন নিজে থেকে সেই ঘরে চলে যাবে। ব্যাংকে যোগ করা প্রশ্ন সরাসরি ওয়েবসাইটের বিভাগে দেখা যায়, আলাদা করে পরীক্ষায় যোগ করতে হয় না।</p>
            <div className="row" style={{ marginBottom: 10 }}><button className="gb" onClick={tplCSV}>CSV টেমপ্লেট</button><button className="gb" onClick={tplXLSX}>Excel টেমপ্লেট</button></div>
            <input className="inp" style={{ paddingTop: 9 }} type="file" accept=".csv,.xlsx,.xls,.json,text/csv" onChange={(e) => { onBankFile(e.target.files?.[0]); e.target.value = ""; }} />
            {bprev && <div style={{ marginTop: 12 }}>
              {bprev.fatal ? <p style={{ color: "#B3261E" }}>{bprev.fatal}</p> : (() => {
                const okN = bprev.items.filter((x) => x.q && !x.dup).length, errN = bprev.items.filter((x) => x.errs.length).length, dupN = bprev.items.filter((x) => x.dup && !x.errs.length).length;
                return (<>
                  <p style={{ margin: "0 0 8px" }}><b>{bprev.file}</b>: মোট {bn(bprev.items.length)} সারি · <span style={{ color: "#1B7F3B" }}>বৈধ {bn(okN)}</span> · <span style={{ color: "#B3261E" }}>ত্রুটি {bn(errN)}</span> · <span style={{ color: "#8A4B00" }}>ডুপ্লিকেট {bn(dupN)}</span></p>
                  {bprev.items.filter((x) => x.errs.length || x.dup).slice(0, 40).map((x) => <div key={x.n} className="it" style={{ fontSize: 14 }}>সারি {bn(x.n)}: {x.errs.length ? <span className="bd bad">{x.errs.join(", ")}</span> : <span className="bd warn">ডুপ্লিকেট, বাদ যাবে</span>}</div>)}
                  <div className="row" style={{ marginTop: 8 }}><button className="pb" disabled={busy || !okN} onClick={confirmBankImport}>{busy ? "যোগ হচ্ছে..." : `${bn(okN)}টি প্রশ্ন ব্যাংকে যোগ করুন`}</button><button className="gb" onClick={() => setBprev(null)}>বাতিল</button></div></>);
              })()}</div>}
          </div>

          <div className="card"><h2>পরীক্ষায় যোগ করুন</h2>
            <label className="f" style={{ marginBottom: 10 }}>কোন পরীক্ষায়?
              <select className="inp" value={curExam ?? ""} onChange={(e) => setCurExam(Number(e.target.value) || null)}><option value="">— বেছে নিন —</option>{exams.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
            <div className="row">
              <button className="pb" disabled={busy || !pick.length || !curExam} onClick={() => addToExam("picked")}>টিক দেওয়া {bn(pick.length)}টি যোগ করুন</button>
              <input className="inp" style={{ width: 90 }} type="number" min={1} max={500} value={rcount} onChange={(e) => setRcount(e.target.value)} aria-label="র‍্যান্ডম সংখ্যা" />
              <button className="gb" disabled={busy || !curExam} onClick={() => addToExam("random")}>নিচের ফিল্টার অনুযায়ী র‍্যান্ডম যোগ</button>
            </div>
          </div>

          <div className="card"><h2>প্রশ্নব্যাংক (মোট {bn(bankTotal)})</h2>
            <p className="mut">{counts.map((c) => `${c.subject}: ${bn(c.total)}`).join(" · ")}</p>
            <div className="row" style={{ marginBottom: 8 }}><input className="inp" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={bsub ? "নতুন টপিক" : "নতুন বিষয়"} />{!bsub && <select className="inp" value={grp} onChange={(e) => setGrp(e.target.value)} aria-label="বিভাগ">{["বাংলা", "ইংরেজি", "সাধারণ জ্ঞান", "নার্সিং টেকনিক্যাল", "গত বছরের প্রশ্ন"].map((g) => <option key={g}>{g}</option>)}</select>}<button className="gb" onClick={addName}>যোগ</button>{bsub && <button className="gb r" onClick={delName}>{btop ? "টপিক সরান" : "বিষয় সরান"}</button>}<button className="gb" onClick={() => { setDupOnly(!dupOnly); setPage(0); }}>{dupOnly ? "সব প্রশ্ন" : "Duplicate দেখুন"}</button></div>
            <div className="fg" style={{ marginTop: 0 }}>
              <label className="f">বিষয়<select className="inp" value={bsub} onChange={(e) => { setBsub(e.target.value); setBtop(""); setPage(0); }}><option value="">সব বিষয়</option>{bankSubs.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="f">টপিক<select className="inp" value={btop} onChange={(e) => { setBtop(e.target.value); setPage(0); }}><option value="">সব টপিক</option>{bankTops.map((x) => <option key={x}>{x}</option>)}</select></label>
              <input className="inp full" placeholder="প্রশ্নের লেখা দিয়ে খুঁজুন" value={bq} onChange={(e) => { setBq(e.target.value); setPage(0); }} />
            </div>
            <div className="row" style={{ marginBottom: 6 }}><button className="gb" onClick={() => setPick(bankList.slice(0, 500).map((x) => x.id))}>দেখানো সব টিক (সর্বোচ্চ ৫০০)</button><button className="gb" onClick={() => setPick([])}>টিক মুছুন</button></div>
            {bankList.map((x) => <div key={x.id} className="it" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <input type="checkbox" style={{ width: 22, height: 22, marginTop: 3 }} checked={pick.includes(x.id)} onChange={() => setPick((p) => (p.includes(x.id) ? p.filter((i) => i !== x.id) : [...p, x.id]))} aria-label="নির্বাচন" />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{x.question}</div>
                <div className="mut" style={{ margin: "3px 0 8px" }}>উত্তর: {x.correct} · {bn(x.marks)} নম্বর{x.subject ? ` · ${x.subject}` : ""}{x.topic ? ` › ${x.topic}` : ""}</div>
                <div className="row"><button className="gb" onClick={() => editB(x)}>সম্পাদনা</button><button className="gb r" onClick={() => delB(x)}>মুছুন</button></div></div></div>)}
            {!dupOnly && <div className="row"><button className="gb" disabled={!page} onClick={() => setPage(page - 1)}>আগের</button><span>পৃষ্ঠা {bn(page + 1)}</span><button className="gb" disabled={bank.length < 50} onClick={() => setPage(page + 1)}>পরের</button></div>}
            {bank.length === 0 && <p className="mut">কোনো প্রশ্ন পাওয়া যায়নি।</p>}</div>
        </>)}

        {tab === "results" && (<>
          {Picker}
          {cur && <div className="card">
            <div className="row" style={{ marginBottom: 10 }}>
              <button className={merit ? "gb on" : "gb"} onClick={() => setMerit(true)}>মেধা তালিকা</button><button className={!merit ? "gb on" : "gb"} onClick={() => setMerit(false)}>সব চেষ্টা</button>
              <button className="gb" onClick={exportCSV}>CSV</button><button className="gb" onClick={exportXLSX}>Excel</button></div>

            <div className="row" style={{ margin: "10px 0" }}><button className="gb" onClick={loadStats}>প্রশ্নভিত্তিক পরিসংখ্যান</button></div>
            {stats && <div style={{ marginBottom: 12 }}>
              <p className="mut">জমা পড়েছে {bn(stats.submitted)}টি · গড় {stats.average_percentage === null ? "—" : bn(stats.average_percentage) + "%"}</p>
              {(stats.questions || []).map((q: any, i: number) => { const pc = q.attempted ? Math.round((q.correct / q.attempted) * 100) : null; return <div key={q.id} className="it" style={{ fontSize: 14 }}>{bn(i + 1)}. {q.question} <span className={pc === null ? "bd" : pc < 40 ? "bd bad" : pc < 70 ? "bd warn" : "bd on"}>{pc === null ? "কেউ উত্তর দেয়নি" : `সঠিক ${bn(pc)}% (${bn(q.correct)}/${bn(q.attempted)})`}</span></div>; })}
            </div>}
            <input className="inp" placeholder="নাম বা মোবাইল দিয়ে খুঁজুন" value={search} onChange={(e) => setSearch(e.target.value)} />
            <p className="mut">{bn(list.length)}জন{merit ? " · নম্বর বেশি, সমান হলে কম সময়ে জমা দেওয়া আগে" : ""}</p>
            {list.map((a, i) => <div key={a.id} className="it"><div className="row" style={{ justifyContent: "space-between" }}>
              <div>{merit && <b style={{ color: "#B0006D" }}>{bn(i + 1)}. </b>}<b>{a.candidate_name}</b> <span className="mut">{a.mobile}</span></div>
              <div><b>{a.status === "submitted" ? `${bn(a.obtained_marks)}/${bn(a.total_marks)}` : "চলছে"}</b></div></div>
              <div className="mut">{a.status === "submitted" ? `সঠিক ${bn(a.correct_count)} · ভুল ${bn(a.wrong_count)} · বাকি ${bn(a.unanswered_count)} · ${bn(a.percentage)}% · ${a.passed === null ? "" : a.passed ? "উত্তীর্ণ" : "অনুত্তীর্ণ"}` : `শুরু ${fmtDT(a.started_at)}`}</div></div>)}
            {list.length === 0 && <p className="mut">কোনো ফলাফল নেই।</p>}</div>}
        </>)}
      </div>{Toast}
    </div>
  );
}
