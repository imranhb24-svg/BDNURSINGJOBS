"use client";
import BankExam, { GROUPS, groupsOf } from "./BankExam";
import { useMemberForm } from "./StartBox";
import ModelTest from "./ModelTest";
import { sbUrl, sbKey } from "../lib/supabase";
import { groupOf } from "./links";
import { useEffect, useRef, useState } from "react";
import { rpc, errText, bn, fmtDT, fmtDur, TYPE_LABEL } from "../lib/mcq";
import { subjectImage } from "../lib/subjectImage";
import ShareBar from "../components/ShareBar";
import { LOGO } from "../components/logoData";

import PayBox from "./PayBox";
type ExamInfo = { id: number; title: string; subject: string | null; topic: string | null; exam_type: string; description: string | null; duration_minutes: number; negative_marking: number; pass_marks: number | null; starts_at: string | null; ends_at: string | null; question_count: number; total_marks: number };
type Q = { id: number; question: string; a: string; b: string; c: string; d: string; marks: number; subject: string | null; topic: string | null };
type Session = { status: "in_progress"; attempt_id: string; token: string; candidate_name: string; deadline: string; server_now: string; answers: Record<string, string>; marked: number[]; exam: { title: string; negative_marking: number; exam_type: string }; questions: Q[] };
type Review = { id: number; question: string; a: string; b: string; c: string; d: string; correct: string; selected: string | null; explanation: string | null; subject: string | null; topic: string | null; marks: number };
type Brk = { subject: string; total: number; correct: number; wrong: number; unanswered: number; marks: number; obtained: number };
type Result = { status: "submitted"; attempt_id: string; candidate_name: string; exam_title: string; exam_type: string; negative_marking: number; negative_deducted: number | null; total_questions: number; correct: number; wrong: number; unanswered: number; total_marks: number; obtained_marks: number; percentage: number; passed: boolean | null; pass_marks: number | null; submitted_at: string; time_taken_seconds: number | null; rank: number | null; participants: number | null; breakdown: Brk[]; review_available: boolean; review: Review[] | null };
type Local = { id: string; token: string };
type Hist = { attempt_id: string; exam_title: string; exam_type: string; status: string; started_at: string; submitted_at: string | null; obtained_marks: number | null; total_marks: number | null; percentage: number | null; passed: boolean | null; subjects?: string[] };

const CSS = `
.mq-root,.mq-root *{font-family:'Baloo Da 2','Hind Siliguri',sans-serif;box-sizing:border-box}
.mq-root{max-width:100%;overflow-x:clip;word-break:break-word;overflow-wrap:anywhere}
.mq-root .panel{padding:16px;border-radius:16px}
.mq-in{width:100%;min-height:48px;border:1px solid #E0CCD8;border-radius:12px;padding:0 14px;font:inherit;font-size:16px;background:#fff;color:#2A1E27}
.mq-in:focus{outline:2px solid #B0006D;outline-offset:1px}
.mq-lab{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:15px}
.mq-bar{position:sticky;top:76px;z-index:20;background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(61,10,42,.08)}
.mq-bar .ti{font-size:13px;line-height:1.35;min-width:0}
.mq-timer{font-size:22px;font-weight:700;color:#8A0053;font-variant-numeric:tabular-nums;padding:2px 10px;border-radius:10px;background:#FDF4F9;white-space:nowrap}
.mq-timer.low{color:#B3261E;background:#FCE8E6}
.mq-prog{height:5px;border-radius:99px;background:#F1E6ED;overflow:hidden;flex-basis:100%;margin-top:2px}
.mq-prog i{display:block;height:100%;background:#B0006D;transition:width .25s}
.mq-bar{flex-wrap:wrap}
.mq-qc{background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:12px;margin-top:10px;scroll-margin-top:150px}
.mq-qc.mk{border-color:#E08A00;background:#FFFCF3}
.mq-qh{display:flex;gap:8px;align-items:flex-start;margin-bottom:8px}
.mq-qn{flex:0 0 auto;min-width:28px;height:28px;padding:0 6px;border-radius:8px;background:#FBE4F1;color:#8A0053;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}
.mq-qt{flex:1;margin:0;font-size:17px;line-height:1.55;font-weight:600;white-space:pre-wrap}
.mq-opt{display:flex;gap:10px;align-items:center;width:100%;text-align:left;padding:7px 12px;border:1.5px solid #E0CCD8;border-radius:11px;background:#fff;font:inherit;font-size:15.5px;line-height:1.45;cursor:pointer;margin-bottom:6px;min-height:42px;color:#2A1E27;transition:border-color .12s,background .12s}
.mq-opt:hover{border-color:#B0006D}
.mq-opt.on{border-color:#B0006D;background:#FDE7F2}
.mq-opt.ok{border-color:#1B7F3B;background:#E3F5E9;cursor:default}
.mq-opt.no{border-color:#B3261E;background:#FCE8E6;cursor:default}
.mq-key{flex:0 0 26px;height:26px;border-radius:50%;border:1.5px solid #B0006D;color:#B0006D;font-weight:700;font-size:12.5px;display:flex;align-items:center;justify-content:center;background:#fff}
.mq-opt.on .mq-key{background:#B0006D;color:#fff}
.mq-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:2px}
.mq-btn{min-height:46px;padding:0 20px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.mq-btn:disabled{opacity:.55;cursor:default}
.mq-btn.o{background:#fff;color:#B0006D;border:1.5px solid #B0006D}
.mq-btn.d{background:#8E0058}
.mq-btn.sm{min-height:38px;padding:0 12px;font-size:14px}
.mq-btn.mkb{background:#fff;color:#8A4B00;border:1.5px solid #E08A00}
.mq-btn.mkb.on{background:#FFF3D6}
.mq-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}
.mq-stat{background:#FDF4F9;border-radius:12px;padding:8px 6px;text-align:center;font-size:12.5px;line-height:1.3;color:#4B3A45}
.mq-stat b{display:block;font-size:19px;color:#8A0053;line-height:1.25}
.mq-err{background:#FCE8E6;color:#8C1D18;border-radius:12px;padding:10px 14px;margin:10px 0}
.mq-warn{background:#FFF3D6;color:#7A4300;border-radius:12px;padding:8px 12px;margin:8px 0;font-size:14px}
.mq-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.mq-chip{min-height:38px;padding:0 14px;border-radius:999px;border:1.5px solid #E0CCD8;background:#fff;font:inherit;font-size:14px;font-weight:600;color:#4B3A45;cursor:pointer}
.mq-chip.on{background:#B0006D;border-color:#B0006D;color:#fff}
.mq-hero{display:flex;gap:14px;align-items:center}
.mq-ring{position:relative;width:78px;height:78px;flex:0 0 78px}
.mq-ring b{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:17px;color:#8A0053;line-height:1.1}
.mq-ring b small{font-size:10px;font-weight:500;color:#6B5863}
.mq-sb{margin-bottom:10px}
.mq-sb .t{display:flex;justify-content:space-between;gap:10px;font-size:14px;margin-bottom:3px}
.mq-sb .tr{display:flex;height:10px;border-radius:99px;overflow:hidden;background:#F1E6ED}
.mq-sb .tr i{display:block;height:100%}
.mq-tag{display:inline-block;font-size:12px;font-weight:600;padding:2px 10px;border-radius:999px;background:#FBE4F1;color:#8A0053}
.mq-ld{display:inline-block;width:18px;height:18px;border:3px solid #F1D5E5;border-top-color:#B0006D;border-radius:50%;animation:mqs .8s linear infinite;vertical-align:-4px;margin-right:8px}
@keyframes mqs{to{transform:rotate(360deg)}}
.mq-sv{font-size:12px;color:#6B5863}
.mq-sv.bad{color:#B3261E;font-weight:600}
@media(max-width:560px){.mq-bar{top:64px}.mq-btn{padding:0 16px}.mq-qt{font-size:16.5px}}

.mq-cardwrap{max-width:620px;margin:0 auto}
.mq-card{position:relative;background:#fff;border:1.5px solid #E7D3F3;border-radius:22px;overflow:hidden;padding:12px 12px 8px;box-shadow:0 6px 24px rgba(72,0,120,.12)}
.mq-ch{display:flex;justify-content:space-between;align-items:flex-start;min-height:62px}
.mq-ch img{display:block;height:34px;width:auto}
.mq-tl{font-style:italic;font-weight:600;font-size:12px;color:#480078;margin-top:1px;line-height:1.2}
.mq-wave{position:absolute;top:0;right:0;width:46%;height:70px;pointer-events:none}
.mq-banner{display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(90deg,#480078,#B00070);color:#fff;border-radius:999px;padding:7px 14px;font-weight:700;font-size:19px;line-height:1.3;position:relative}
.mq-mid{display:flex;align-items:center;gap:10px;margin:12px 0 10px}
.mq-ringbox{position:relative;flex:0 0 36%;max-width:150px;aspect-ratio:1}
.mq-ringbox svg{display:block;width:100%;height:100%}
.mq-ringbox .tx{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#B00070;font-weight:700;line-height:1}
.mq-ringbox .in{display:flex;align-items:baseline;white-space:nowrap}
.mq-ringbox .big{font-size:clamp(26px,9vw,40px)}
.mq-ringbox .sm{font-size:clamp(15px,5vw,22px);color:#480078}
.mq-vd{align-self:stretch;width:2px;background:#480078;opacity:.8;border-radius:2px}
.mq-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.mq-pill{display:flex;align-items:center;gap:6px;background:#FBD9EC;color:#B00070;border-radius:999px;padding:3px 10px;font-weight:700;font-size:14px;line-height:1.35}
.mq-row{display:flex;gap:7px;align-items:flex-start;font-size:14px;line-height:1.4;color:#2A1E27;font-weight:600}
.mq-row svg{flex:0 0 18px;margin-top:1px}
.mq-cand{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(90deg,#FDE3F1,#EBDDFB);border:1.5px solid #B00070;color:#480078;border-radius:10px;padding:2px 10px;font-weight:700;font-size:16px;line-height:1.4;max-width:100%;overflow-wrap:anywhere}
.mq-st4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.mq-st4>div{background:#FCE4F1;border-radius:12px;padding:7px 2px 6px;text-align:center;font-size:11.5px;line-height:1.25;color:#2A1E27;font-weight:600}
.mq-st4 b{display:block;font-size:19px;color:#480078;line-height:1.3;margin-top:2px}
.mq-ic{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;color:#fff;font-weight:700;font-size:15px;line-height:1}
.mq-strip{display:flex;align-items:center;background:#FCE4F1;border-radius:14px;margin-top:6px;padding:7px 6px;font-size:13.5px;font-weight:600;color:#2A1E27}
.mq-strip>div{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;text-align:center;line-height:1.3}
.mq-strip b{color:#480078;font-size:16px}
.mq-strip>i{width:1.5px;align-self:stretch;background:#B00070;opacity:.55}
.mq-wm{text-align:center;font-size:12px;font-weight:700;color:#B00070;margin-top:6px;letter-spacing:.2px}
.mq-cardbtns{display:flex;gap:8px;margin-top:12px}
.mq-cardbtns .mq-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;font-size:15px;padding:0 10px;min-height:48px;border-radius:14px}
.mq-btn.grad{background:linear-gradient(90deg,#B00070,#480078)}
.mq-btn.bo{background:#fff;color:#B00070;border:1.5px solid #B00070}
@media(max-width:380px){.mq-banner{font-size:16px}.mq-row{font-size:13px}.mq-cand{font-size:15px}.mq-st4>div{font-size:10.5px}.mq-st4 b{font-size:17px}.mq-cardbtns .mq-btn{font-size:14px}}
@media print{.mq-btn,.mq-chips{display:none!important}}
.mq-exam{padding-bottom:32px}
.mq-exam .mq-exinfo{background:#fff;border:1px solid #EBDDE6;border-radius:14px;padding:8px 12px;margin-bottom:6px}
.mq-exam .mq-exser{font-size:15px;font-weight:700;line-height:1.3;color:#2A1E27}
.mq-exam .mq-exsub{font-size:clamp(19px,4.6vw,24px);font-weight:800;line-height:1.2;color:#B00070;margin-top:1px}
.mq-exam .mq-exmeta{font-size:12.5px;color:#4B3A45;margin-top:2px}
.mq-exam .mq-bar{top:76px;padding:4px 10px;border-radius:12px;gap:8px;flex-wrap:nowrap;margin-bottom:6px}
.mq-exam .mq-bt{font-size:13px;font-weight:600;color:#4B3A45}
.mq-exam .mq-timer{font-size:19px;padding:0 8px;margin-left:auto}
.mq-exam .mq-prog{position:absolute;left:10px;right:10px;bottom:2px;flex-basis:auto;margin:0;height:3px}
.mq-exam .mq-bar{position:sticky;padding-bottom:9px}
.mq-exam .mq-qc{padding:8px 10px;margin-top:6px;border-radius:12px;scroll-margin-top:150px}
.mq-exam .mq-qh{margin-bottom:5px;gap:7px}
.mq-exam .mq-qn{min-width:24px;height:24px;font-size:13px;border-radius:7px}
.mq-exam .mq-qt{font-size:16px;line-height:1.45}
.mq-exam .mq-opt{padding:3px 10px;min-height:36px;margin-bottom:4px;font-size:15px;line-height:1.35;border-radius:10px;gap:8px}
.mq-exam .mq-key{flex:0 0 22px;height:22px;font-size:11.5px}
.mq-exam .mq-acts{gap:6px;margin-top:0}
.mq-exam .mq-acts .mq-btn.sm{min-height:30px;padding:0 10px;font-size:13px;border-radius:9px}
`;

const KEYS = ["A", "B", "C", "D"] as const;
const TYPE_RESULT: Record<string, string> = { subject: "বিষয়ভিত্তিক ফলাফল", topic: "টপিকভিত্তিক ফলাফল", model: "মডেল টেস্ট ফলাফল", nursing_mcq: "নার্সিং MCQ ফলাফল", medical_mcq: "মেডিকেল ও হেলথ MCQ ফলাফল", govt_job: "সরকারি চাকরির প্রস্তুতি ফলাফল", previous_year: "আগের বছরের প্রশ্নের ফলাফল", nursing_admission: "নার্সিং ভর্তি প্রস্তুতি ফলাফল" };
// html2canvas-এ লেখা নিচে নেমে যাওয়া ঠেকাতে img-কে ছবি তোলার সময় inline রাখা হয়
const H2C = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
async function loadH2C(): Promise<any> {
  const w = window as any;
  if (w.html2canvas) return w.html2canvas;
  await new Promise<void>((res, rej) => {
    const s = document.createElement("script");
    s.src = H2C; s.onload = () => res(); s.onerror = () => rej(new Error("h2c"));
    document.head.appendChild(s);
  });
  return w.html2canvas;
}
const lsGet = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const p = (n: number) => n.toLocaleString("bn-BD", { minimumIntegerDigits: 2, useGrouping: false });
  const h = Math.floor(s / 3600);
  return h > 0 ? `${p(h)}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}` : `${p(Math.floor(s / 60))}:${p(s % 60)}`;
};
const readLocal = (): Local[] => { try { const v = JSON.parse(lsGet("bnj_mcq_history") || "[]"); return Array.isArray(v) ? v.filter((x) => x && x.id && x.token) : []; } catch { return []; } };


const IS = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const CHIP_IC: Record<string, React.ReactNode> = {
  all: <svg {...IS}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" /></svg>,
  nursing_mcq: <svg {...IS}><path d="M5 20V10M12 20V4M19 20v-7" /></svg>,
  medical_mcq: <svg {...IS}><path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2a4 4 0 0 0 8 0v-1" /><circle cx="18" cy="12" r="2" /></svg>,
  govt_job: <svg {...IS}><path d="M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18" /></svg>,
  previous_year: <svg {...IS}><path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" /></svg>,
  model: <svg {...IS}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M9 12l2 2 4-4" /></svg>,
  subject: <svg {...IS}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" /></svg>,
  nursing_admission: <svg {...IS}><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5" /></svg>,
};
const TILE_IC = [
  <svg key="a" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 9a5 5 0 0 1 10 0v1H7zM12 5v3M10.5 6.5h3" /><path d="M2 19c3-2 7-2 10 0 3-2 7-2 10 0V12c-3-2-7-2-10 0-3-2-7-2-10 0z" /></svg>,
  <svg key="b" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7zM6 9h2M6 12h2M16 9h2M16 12h2" /></svg>,
];
const CAL = <svg {...IS} width="16" height="16"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
const HG = <svg {...IS} width="16" height="16"><path d="M6 3h12M6 21h12M7 3c0 5 5 5 5 9s-5 4-5 9M17 3c0 5-5 5-5 9s5 4 5 9" /></svg>;

export default function ExamClient() {
  const [view, setView] = useState<"loading" | "list" | "register" | "exam" | "result">("loading");
  const [exams, setExams] = useState<ExamInfo[]>([]);
  const [filter, setFilter] = useState("all");
  const [stats, setStats] = useState<Record<string, string>>({});
  useEffect(() => {
    // অ্যাডমিনের হাতে দেওয়া সংখ্যা; ডাটাবেস থেকে গোনা হয় না
    fetch(`${sbUrl}/rest/v1/site_settings?key=eq.mcq_stats&select=value`, { headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : [])).then((d: any) => setStats(d?.[0]?.value || {})).catch(() => {});
  }, []);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const tab = p.get("tab");
    const linked = groupOf((p.get("q") || "").split("-")[0]);
    if (linked) setFilter(linked);
    if (p.get("mt")) setFilter("মডেল টেস্ট");
    if (tab === "read") setFilter("বাংলা");
    if (tab === "exam") setFilter("মডেল টেস্ট");
    if (tab && GROUPS.includes(tab)) setFilter(tab);
  }, []);
  const [sel, setSel] = useState<ExamInfo | null>(null);
  const [trx, setTrx] = useState("");
  const [form, setForm] = useState({ name: "", mobile: "", email: "" });
  const isMember = useMemberForm(form, setForm);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [ses, setSes] = useState<Session | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [left, setLeft] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [saveSt, setSaveSt] = useState<"saved" | "saving" | "error">("saved");
  const [result, setResult] = useState<Result | null>(null);
  const [rvFilter, setRvFilter] = useState<"all" | "wrong" | "none" | "ok">("all");
  const [hist, setHist] = useState<Hist[]>([]);
  const [allHist, setAllHist] = useState(false);
  const offset = useRef(0);
  const viewRef = useRef<string>("loading");
  const cardRef = useRef<HTMLDivElement | null>(null);
  const deepId = useRef<string | null>(null);
  const popRef = useRef<() => void>(() => {});
  const [imgBusy, setImgBusy] = useState(false);
  viewRef.current = view;
  const deadlineMs = useRef(0);
  const submitting = useRef(false);
  const lastTry = useRef(0);
  const ansRef = useRef<Record<string, string>>({});
  const markRef = useRef<number[]>([]);
  const saveTimer = useRef<any>(null);
  const sesRef = useRef<Session | null>(null);

  async function loadHist() {
    const items = readLocal();
    if (!items.length) { setHist([]); return; }
    try { setHist((await rpc<Hist[]>("get_mcq_history", { p_items: items.slice(0, 50) })) || []); } catch { setHist([]); }
  }

  async function loadList() {
    setErr(""); setView("loading");
    try {
      const list = (await rpc<ExamInfo[]>("list_published_exams", {})) || [];
      setExams(list);
      // সরাসরি লিংক: /exam-preparation?id=পরীক্ষার-id
      const want = deepId.current; deepId.current = null;
      if (want) {
        const ex = list.find((x) => String(x.id) === want);
        if (ex) { setSel(ex); setView("register"); return; }
        setErr("এই লিংকের পরীক্ষাটি এখন চালু নেই। নিচের তালিকা থেকে অন্য পরীক্ষা বেছে নিন।");
        try { window.history.replaceState(null, "", "/exam-preparation"); } catch {}
      }
    } catch (e) { setErr(errText(e)); }
    setView("list");
  }

  function openExam(e: ExamInfo) {
    setSel(e); setErr("");
    try { window.history.pushState({ mcq: "reg" }, "", `/exam-preparation?id=${e.id}`); } catch {}
    setView("register");
  }

  // বেছে নেওয়া বিভাগ লিংকে থাকে, তাই রিফ্রেশ বা ফিরে এলেও একই বিভাগ খোলে
  const tabUrl = (t: string) => (t === "all" ? "/exam-preparation" : `/exam-preparation?tab=${encodeURIComponent(t)}`);
  function chooseTab(t: string) {
    setFilter(t);
    try { window.history.replaceState(null, "", tabUrl(t)); window.dispatchEvent(new Event("bnj-tab")); } catch {}
  }

  // নিচের মেনু থেকে ট্যাব বদল (শুধু তালিকা দেখা অবস্থায়)
  useEffect(() => {
    const on = (e: Event) => {
      if (view !== "list") return;
      e.preventDefault();
      chooseTab((e as CustomEvent<string>).detail);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("bnj-go", on);
    return () => window.removeEventListener("bnj-go", on);
  }, [view]);

  function showList() {
    try { window.history.replaceState(null, "", tabUrl(filter)); } catch {}
    setSel(null); loadList();
  }

  function backToList() {
    if (typeof window !== "undefined" && window.history.state && window.history.state.mcq) window.history.back();
    else showList();
  }

  function forget(id: string) {
    lsSet("bnj_mcq_history", JSON.stringify(readLocal().filter((x) => x.id !== id)));
  }

  // ব্যাক বাটনে পরীক্ষা থেকে বের হলে চলমান উত্তর বাতিল; পরেরবার নতুন করে শুরু হবে।
  function discardExam() {
    const s = sesRef.current;
    submitting.current = true;
    clearTimeout(saveTimer.current);
    if (s) {
      rpc("abandon_mcq_attempt", { p_attempt: s.attempt_id, p_token: s.token })
        .catch(() => rpc("save_mcq_answers", { p_attempt: s.attempt_id, p_token: s.token, p_answers: {}, p_marked: [] }).catch(() => {}));
      forget(s.attempt_id);
    }
    sesRef.current = null; ansRef.current = {}; markRef.current = [];
    setSes(null); setAnswers({}); setMarked([]); setConfirm(false); setErr("");
    lsSet("bnj_mcq_active", null);
    showList();
  }
  popRef.current = () => {
    const v = viewRef.current;
    if (v === "exam") discardExam();
    else if (v === "register" || v === "result") { setResult(null); showList(); }
  };

  function begin(d: Session) {
    offset.current = new Date(d.server_now).getTime() - Date.now();
    deadlineMs.current = new Date(d.deadline).getTime();
    submitting.current = false;
    sesRef.current = d;
    ansRef.current = d.answers || {};
    markRef.current = Array.isArray(d.marked) ? d.marked : [];
    setSes(d); setAnswers(d.answers || {}); setMarked(markRef.current); setConfirm(false); setErr(""); setSaveSt("saved");
    setLeft(Math.max(0, deadlineMs.current - (Date.now() + offset.current)));
    lsSet("bnj_mcq_active", JSON.stringify({ id: d.attempt_id, token: d.token }));
    setView("exam");
    if (typeof window !== "undefined") {
      try { window.history.pushState({ mcq: "exam" }, "", window.location.pathname + window.location.search); } catch {}
      window.scrollTo({ top: 0 });
    }
  }

  function remember(id: string, token: string) {
    const h = readLocal();
    if (!h.find((x) => x.id === id)) { h.unshift({ id, token }); lsSet("bnj_mcq_history", JSON.stringify(h.slice(0, 50))); }
  }

  function finish(r: Result, token?: string) {
    lsSet("bnj_mcq_active", null);
    if (token) remember(r.attempt_id, token);
    setRvFilter("all");
    setResult(r); setView("result");
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    const onPop = () => popRef.current();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    try { deepId.current = new URLSearchParams(window.location.search).get("id"); } catch {}
    try { const f = JSON.parse(lsGet("bnj_mcq_profile") || "null"); if (f) setForm((o) => ({ ...o, name: f.name || "", mobile: f.mobile || "", email: f.email || "" })); } catch {}
    const a = lsGet("bnj_mcq_active");
    if (a) {
      try {
        const { id, token } = JSON.parse(a);
        rpc<any>("resume_mcq_exam", { p_attempt: id, p_token: token })
          .then(async (d) => {
            if (d.status === "submitted") return finish(d as Result, token);
            // পেজ ছেড়ে যাওয়ার সময় জমা না হয়ে থাকলে এখন জমা হবে
            if (lsGet("bnj_mcq_left") !== String(id)) return begin(d as Session);
            const r = await rpc<Result>("submit_mcq_exam", { p_attempt: id, p_token: token, p_answers: d.answers || {} });
            lsSet("bnj_mcq_left", null);
            finish(r, token);
          })
          .catch(() => { if (lsGet("bnj_mcq_left") !== String(id)) lsSet("bnj_mcq_active", null); loadList(); });
        return;
      } catch { lsSet("bnj_mcq_active", null); }
    }
    loadList();
    // eslint-disable-next-line
  }, []);

  useEffect(() => { if (view === "list") loadHist(); }, [view]);

  async function start() {
    if (!sel) return;
    setErr("");
    if (form.name.trim().length < 2) return setErr("আপনার পুরো নাম লিখুন।");
    if (!/^(\+?88)?01[3-9]\d{8}$/.test(form.mobile.replace(/[\s-]/g, "").replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))))) return setErr("সঠিক মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)।");
    setBusy(true);
    try {
      const d = await rpc<Session>(trx.trim() ? "start_paid_mcq_exam" : "start_mcq_exam", { p_exam_id: sel.id, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null, ...(trx.trim() ? { p_trx: trx } : {}) });
      lsSet("bnj_mcq_profile", JSON.stringify(form));
      remember(d.attempt_id, d.token);
      begin(d);
    } catch (e) { setErr(errText(e)); }
    setBusy(false);
  }

  function flush(now = false) {
    clearTimeout(saveTimer.current);
    const run = () => {
      const s = sesRef.current;
      if (!s || submitting.current) return;
      setSaveSt("saving");
      rpc("save_mcq_answers", { p_attempt: s.attempt_id, p_token: s.token, p_answers: ansRef.current, p_marked: markRef.current })
        .then(() => setSaveSt("saved"))
        .catch(() => { setSaveSt("error"); saveTimer.current = setTimeout(run, 5000); });
    };
    if (now) run(); else saveTimer.current = setTimeout(run, 600);
  }

  function pick(qid: number, key: string) {
    const k = String(qid);
    const next = { ...ansRef.current };
    if (next[k] === key) delete next[k]; else next[k] = key;
    ansRef.current = next;
    setAnswers(next); flush();
  }
  function clearAns(qid: number) {
    const next = { ...ansRef.current }; delete next[String(qid)];
    ansRef.current = next; setAnswers(next); flush();
  }
  // পরীক্ষার মাঝে অন্য পেজে গেলে: সতর্কবার্তা, তারপর উত্তর জমা
  function sendOnLeave() {
    const s = sesRef.current;
    if (!s || submitting.current) return;
    lsSet("bnj_mcq_left", String(s.attempt_id));
    fetch(`${sbUrl}/rest/v1/rpc/submit_mcq_exam`, { method: "POST", keepalive: true, headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_attempt: s.attempt_id, p_token: s.token, p_answers: ansRef.current }) }).catch(() => {});
  }
  useEffect(() => () => { if (viewRef.current === "exam") sendOnLeave(); }, []);
  useEffect(() => {
    if (view !== "exam") return;
    const ask = () => window.confirm("পরীক্ষা ছেড়ে গেলে আপনার উত্তর জমা হয়ে যাবে। জমা দেবেন?");
    const leave = () => { lsSet("bnj_mcq_left", String(sesRef.current?.attempt_id)); submit(); };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.getAttribute("href")!.startsWith("#")) return;
      e.preventDefault(); e.stopPropagation();
      if (ask()) leave();
    };
    const guard = () => window.history.pushState(window.history.state, "", window.location.href);
    const back = () => { if (ask()) leave(); else guard(); };
    const shown = (e: PageTransitionEvent) => { if (e.persisted) leave(); };
    guard();
    window.addEventListener("click", click, true);
    window.addEventListener("popstate", back);
    window.addEventListener("pagehide", sendOnLeave);
    window.addEventListener("pageshow", shown);
    return () => {
      window.removeEventListener("click", click, true);
      window.removeEventListener("popstate", back);
      window.removeEventListener("pagehide", sendOnLeave);
      window.removeEventListener("pageshow", shown);
    };
    // eslint-disable-next-line
  }, [view]);

  function toggleMark(qid: number) {
    const m = markRef.current.includes(qid) ? markRef.current.filter((x) => x !== qid) : [...markRef.current, qid];
    markRef.current = m; setMarked(m); flush();
  }

  async function submit() {
    const s = sesRef.current;
    if (!s || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    clearTimeout(saveTimer.current);
    try {
      const r = await rpc<Result>("submit_mcq_exam", { p_attempt: s.attempt_id, p_token: s.token, p_answers: ansRef.current });
      finish(r, s.token);
    } catch (e) {
      submitting.current = false;
      setErr(errText(e));
    }
    setBusy(false); setConfirm(false);
  }

  useEffect(() => {
    if (view !== "exam") return;
    const t = setInterval(() => {
      const rem = deadlineMs.current - (Date.now() + offset.current);
      setLeft(Math.max(0, rem));
      if (rem <= 0 && !submitting.current && Date.now() - lastTry.current > 3000) {
        lastTry.current = Date.now();
        submit();
      }
    }, 500);
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => { clearInterval(t); window.removeEventListener("beforeunload", warn); };
    // eslint-disable-next-line
  }, [view]);

  // শুধু ফলাফল কার্ডটি PNG ছবি হিসেবে নামানো (বোতাম/হেডার/ফুটার বাদ)
  async function saveImage() {
    const el = cardRef.current;
    if (!el || imgBusy) return;
    setImgBusy(true); setErr("");
    try {
      const h2c = await loadH2C();
      try { await (document as any).fonts?.ready; } catch {}
      const fix = document.createElement("style");
      fix.textContent = "body > div:last-child img{display:inline-block!important}";
      document.head.appendChild(fix);
      const canvas: HTMLCanvasElement = await h2c(el, { scale: Math.max(3, Math.min(4, window.devicePixelRatio || 1)), backgroundColor: "#ffffff", useCORS: true, logging: false }).finally(() => fix.remove());
      const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/png"));
      if (!blob) throw new Error("blob");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `bdnursingjobs-mcq-result-${Date.now()}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch { setErr("ছবি সেভ করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"); }
    setImgBusy(false);
  }

  async function removeHist(h: Hist) {
    const it = readLocal().find((x) => x.id === h.attempt_id);
    if (!it || !window.confirm("পরীক্ষাটি চিরতরে মুছে ফেলবেন? আর ফেরত আনা যাবে না।")) return;
    setErr(""); setBusy(true);
    try {
      await rpc("delete_mcq_attempt", { p_attempt: it.id, p_token: it.token });
      forget(it.id);
      setHist((list) => list.filter((x) => x.attempt_id !== it.id));
    } catch (e) { setErr(errText(e)); }
    setBusy(false);
  }

  async function openHist(h: Hist) {
    const it = readLocal().find((x) => x.id === h.attempt_id);
    if (!it) return;
    setErr(""); setBusy(true);
    try {
      if (h.status === "in_progress") {
        const d = await rpc<any>("resume_mcq_exam", { p_attempt: it.id, p_token: it.token });
        if (d.status === "submitted") finish(d as Result, it.token); else begin(d as Session);
      } else {
        const r = await rpc<Result>("get_mcq_result", { p_attempt: it.id, p_token: it.token });
        setRvFilter("all"); setResult(r); setView("result"); window.scrollTo({ top: 0 });
      }
    } catch (e) { setErr(errText(e)); }
    setBusy(false);
  }

  async function retake(h: any) {
    const it = readLocal().find((x) => x.id === h.attempt_id);
    if (!it) return;
    setErr(""); setBusy(true);
    try {
      const d = await rpc<any>("retake_mcq_exam", { p_attempt: it.id, p_token: it.token });
      remember(d.attempt_id, d.token); begin(d as Session);
    } catch (e) { setErr(errText(e)); }
    setBusy(false);
  }

  const wrap = (c: React.ReactNode) => (<div className="mq-root"><style>{CSS}</style>{c}</div>);

  if (view === "loading") return wrap(<div className="panel" style={{ textAlign: "center", color: "#6B5863" }}><span className="mq-ld" />লোড হচ্ছে...</div>);

  if (view === "list") {
    const shown = exams.filter((e) => filter === "all" || groupsOf(e).includes(filter));
    // সাতটি মূল ধরন সবসময় দেখানো হয়; পুরনো "topic" শুধু থাকলে দেখানো হয়
    const types = ["all", ...GROUPS];
    const icon: Record<string, string> = { "বাংলা": "nursing_admission", "ইংরেজি": "subject", "সাধারণ জ্ঞান": "govt_job", "নার্সিং টেকনিক্যাল": "medical_mcq", "গত বছরের প্রশ্ন": "previous_year", "মডেল টেস্ট": "model" };
    return wrap(
      <>
        {err && <div className="mq-err">{err} <button className="mq-btn o sm" style={{ marginLeft: 8 }} onClick={loadList}>আবার চেষ্টা</button></div>}
        <div className="mq-chips" role="tablist" hidden={filter === "মডেল টেস্ট"}>
          {filter !== "মডেল টেস্ট" && types.map((t) => <button key={t} role="tab" aria-selected={filter === t} className={filter === t ? "mq-chip on" : "mq-chip"} onClick={() => chooseTab(t)}>{CHIP_IC[icon[t] || t] ?? CHIP_IC.model}{t === "all" ? "লাইভ পরীক্ষা" : t}</button>)}
        </div>
        {filter !== "মডেল টেস্ট" && (() => {
          const shown = ([["q", "?", "মোট প্রশ্ন"], ["t", <svg width="19" height="19" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M2 5c4-1 7 0 9 2v13c-2-2-5-2-9-1zM22 5c-4-1-7 0-9 2v13c2-2 5-2 9-1z" /></svg>, "মোট টপিক"], ["e", <svg width="19" height="19" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M9 11a4 4 0 100-8 4 4 0 000 8zm0 2c-4 0-7 2-7 5v2h14v-2c0-3-3-5-7-5zm8-2a3 3 0 100-6 3 3 0 000 6zm1 2h-2c1.3 1.2 2 2.9 2 5v2h4v-2c0-3-2-5-4-5z" /></svg>, "মোট পরীক্ষার্থী"]] as const)
            .filter(([k]) => stats[`${k}_on`] !== "no");
          return shown.length > 0 && <div className="xs" style={{ gridTemplateColumns: `repeat(${shown.length},minmax(0,1fr))` }}>
            {shown.map(([k, ic, label]) => <div key={k}><i>{ic}</i><span style={{ minWidth: 0, overflowWrap: "anywhere" }}><b>{stats[k] ? stats[k].replace(/[0-9]/g, (c) => "০১২৩৪৫৬৭৮৯"[Number(c)]) : "—"}</b>{label}</span></div>)}
          </div>;
        })()}
        {filter === "মডেল টেস্ট" ? <ModelTest onStart={(d, p) => { lsSet("bnj_mcq_profile", JSON.stringify(p)); remember(d.attempt_id, d.token); begin(d); }} /> : filter !== "all" && <BankExam key={filter} group={filter} onStart={(d, p) => { lsSet("bnj_mcq_profile", JSON.stringify(p)); remember(d.attempt_id, d.token); begin(d); }} />}
        {filter === "মডেল টেস্ট" && (hist as any[]).some((h) => h.is_auto) && <div className="panel" style={{ maxWidth: 560, margin: "0 auto 14px" }}>
          <b>আগের তৈরি পরীক্ষা</b>
          {(hist as any[]).filter((h) => h.is_auto).slice(0, allHist ? undefined : 5).map((h) => <div key={h.attempt_id} style={{ borderTop: "1px solid #EBDDE6", padding: "10px 0" }}>
            <div style={{ fontWeight: 600 }}>{h.subjects?.length ? `${h.subjects.join(", ")} মডেল টেস্ট` : h.exam_title} · {bn(h.questions)}টি প্রশ্ন</div>
            <small>{fmtDT(h.started_at)}{h.status === "submitted" ? ` · নম্বর ${bn(h.obtained_marks)}/${bn(h.total_marks)}` : " · অসম্পূর্ণ"}</small>
            <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
              <button className="mq-btn o sm" disabled={busy} onClick={() => openHist(h)}>{h.status === "submitted" ? "ফলাফল" : "চালিয়ে যান"}</button>
              {h.status === "submitted" && <button className="mq-btn sm" disabled={busy} onClick={() => retake(h)}>আবার দিন</button>}
              <button className="mq-btn o sm" style={{ marginLeft: "auto", color: "#B3261E", borderColor: "#B3261E" }} disabled={busy} onClick={() => removeHist(h)}>মুছুন</button>
            </div>
          </div>)}
          {!allHist && (hist as any[]).filter((h) => h.is_auto).length > 5 && <button type="button" className="mq-btn o sm" onClick={() => setAllHist(true)}>আরও দেখুন</button>}
        </div>}
        {filter === "all" && exams.length === 0 && !err && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখন কোনো লাইভ পরীক্ষা চালু নেই। প্রতি সপ্তাহে নতুন পরীক্ষা আসবে।</div>}
        {filter === "all" && exams.length > 0 && shown.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এই বিভাগে এখনো কোনো পরীক্ষা যোগ হয়নি। শীঘ্রই আসছে।</div>}
        <div className="xl">
          {(filter === "all" || filter === "গত বছরের প্রশ্ন" ? shown : []).map((e, idx) => {
            const upcoming = e.starts_at && new Date(e.starts_at).getTime() > Date.now();
            const img = (e as any).image_url;
            return (
              <div key={e.id} className="xr">
                <span className={`xr-book c${idx % 3}`} aria-hidden="true">{img ? <img src={img} alt="" loading="lazy" /> : <svg viewBox="0 0 24 24"><path d="M2 5q5-2 9 1v14q-4-3-9-1zM22 5q-5-2-9 1v14q4-3 9-1z" /></svg>}</span>
                <span className="xr-main">
                  <b>{e.title}</b>
                  <small>{e.subject || e.topic || TYPE_LABEL[e.exam_type]} | {bn(e.question_count)}টি প্রশ্ন | {bn(e.total_marks)} নম্বর | {bn(e.duration_minutes)} মিনিট</small>
                  {e.description && <small>{e.description}</small>}
                  {upcoming && <small>শুরু হবে {fmtDT(e.starts_at)}</small>}
                  {e.ends_at && <small>শেষ সময়: {fmtDT(e.ends_at)}</small>}
                </span>
                {!upcoming && <button type="button" className="xr-go" onClick={() => openExam(e)}>▶ পরীক্ষা দিন</button>}
                <ShareBar path={`/exam-preparation?id=${e.id}`} title={e.title} variant="compact" />
              </div>
            );
          })}
        </div>
        <a className="xb" href="/courses"><i aria-hidden="true">🎯</i><span><b>সঠিক প্রস্তুতি, সফল ক্যারিয়ার!</b>BDNursingJobs – আপনার ক্যারিয়ারের নির্ভরযোগ্য সহযোগী</span></a>
      </>
    );
  }

  if (view === "register" && sel) {
    return wrap(
      <div className="panel" style={{ maxWidth: 560, margin: "0 auto" }}>
        <span className="mq-tag">{TYPE_LABEL[sel.exam_type] || "পরীক্ষা"}</span>
        <h2 style={{ margin: "8px 0 4px", fontSize: 22 }}>{sel.title}</h2>
        <p style={{ margin: "0 0 14px", color: "#4B3A45" }}>{bn(sel.question_count)}টি প্রশ্ন · {bn(sel.total_marks)} নম্বর · {bn(sel.duration_minutes)} মিনিট{sel.negative_marking > 0 ? ` · প্রতি ভুল উত্তরে প্রশ্নের নম্বরের ${bn(sel.negative_marking)} অংশ কাটা যাবে` : ""}</p>
        <div className="sbx sbx-reg">
          {!isMember && <label className="mq-lab">পুরো নাম *<input className="mq-in" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>}
          {!isMember && <label className="mq-lab">মোবাইল নম্বর *<input className="mq-in" inputMode="tel" placeholder="01XXXXXXXXX" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} autoComplete="tel" /></label>}
          <label className="mq-lab">ইমেইল (ঐচ্ছিক)<input className="mq-in" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
        </div>
        <p style={{ fontSize: 14, color: "#6B5863", lineHeight: 1.5 }}>আপনার তথ্য শুধু পরীক্ষার ফল ও মেধা তালিকার জন্য ব্যবহার হবে, প্রকাশ্যে দেখানো হবে না। শুরু করলেই সময় গণনা শুরু হবে। পাতা রিফ্রেশ করলেও সময় থামবে না এবং সময় শেষ হলে উত্তর নিজে থেকে জমা হবে।</p>
        {err && <div className="mq-err">{err}</div>}
        <PayBox examId={sel.id} name={form.name} mobile={form.mobile} trx={trx} setTrx={setTrx} />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="mq-btn" disabled={busy} onClick={start}>{busy ? "অপেক্ষা করুন..." : "পরীক্ষা শুরু করুন"}</button>
          <button className="mq-btn o" disabled={busy} onClick={backToList}>ফিরে যান</button>
        </div>
      </div>
    );
  }

  if (view === "exam" && ses) {
    const total = ses.questions.length;
    const done = ses.questions.filter((x) => answers[String(x.id)]).length;
    const mkN = ses.questions.filter((x) => marked.includes(x.id)).length;
    const subj = (sel && sel.subject) || Array.from(new Set(ses.questions.map((x) => x.subject).filter(Boolean))).slice(0, 2).join(", ");
    return wrap(
      <div className="mq-exam">
        <div className="mq-exinfo">
          <div className="mq-exser">{ses.exam.title}</div>
          {subj && <div className="mq-exsub">{subj}</div>}
          <div className="mq-exmeta">উত্তর {bn(done)}/{bn(total)}{mkN > 0 ? ` · চিহ্নিত ${bn(mkN)}` : ""} · <span className={saveSt === "error" ? "mq-sv bad" : "mq-sv"}>{saveSt === "saving" ? "সংরক্ষণ হচ্ছে..." : saveSt === "error" ? "সংরক্ষণ হয়নি, আবার চেষ্টা করছি" : "✓ সংরক্ষিত"}</span></div>
        </div>
        <div className="mq-bar">
          <span className="mq-bt">বাকি সময়</span>
          <div className={left < 60000 ? "mq-timer low" : "mq-timer"} role="timer" aria-label="বাকি সময়">{mmss(left)}</div>
          <div className="mq-prog"><i style={{ width: `${(done / total) * 100}%` }} /></div>
        </div>
        {left < 300000 && left > 0 && <div className="mq-warn">সময় প্রায় শেষ! সময় শেষ হলে উত্তর নিজে থেকে জমা হবে।</div>}
        {ses.questions.map((q, i) => {
          const cur = answers[String(q.id)];
          const isMk = marked.includes(q.id);
          return (
            <div key={q.id} id={`q${i + 1}`} className={isMk ? "mq-qc mk" : "mq-qc"}>
              <div className="mq-qh">
                <span className="mq-qn">{bn(i + 1)}</span>
                <p className="mq-qt">{q.question}</p>
              </div>
              {KEYS.map((k) => (
                <button key={k} aria-pressed={cur === k} className={cur === k ? "mq-opt on" : "mq-opt"} onClick={() => pick(q.id, k)}>
                  <span className="mq-key">{cur === k ? "✓" : k}</span><span style={{ flex: 1 }}>{(q as any)[k.toLowerCase()]}</span>
                </button>
              ))}
              <div className="mq-acts">
                <button className={isMk ? "mq-btn sm mkb on" : "mq-btn sm mkb"} onClick={() => toggleMark(q.id)}>{isMk ? "★ চিহ্ন তুলুন" : "☆ পরে দেখব"}</button>
                {cur && <button className="mq-btn sm o" onClick={() => clearAns(q.id)}>উত্তর মুছুন</button>}
                <span className="mq-sv" style={{ marginLeft: "auto", alignSelf: "center" }}>{bn(q.marks)} নম্বর</span>
              </div>
            </div>
          );
        })}
        {err && <div className="mq-err">{err}</div>}
        <button className="mq-btn d" style={{ marginTop: 14, width: "100%" }} onClick={() => setConfirm(true)}>পরীক্ষা জমা দিন</button>
        {confirm && (
          <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, background: "rgba(42,30,39,.55)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
            <div className="panel" style={{ maxWidth: 440, width: "100%", maxHeight: "90vh", overflow: "auto" }}>
              <h3 style={{ margin: "0 0 10px", fontSize: 20 }}>জমা দিতে চান?</h3>
              <div className="mq-grid" style={{ marginBottom: 10 }}>
                <div className="mq-stat"><b>{bn(done)}</b>উত্তর দিয়েছেন</div>
                <div className="mq-stat"><b style={{ color: total - done > 0 ? "#B3261E" : undefined }}>{bn(total - done)}</b>বাকি</div>
                <div className="mq-stat"><b>{bn(mkN)}</b>চিহ্নিত</div>
              </div>
              {total - done > 0 && <div className="mq-warn">{bn(total - done)}টি প্রশ্নের উত্তর দেওয়া হয়নি।</div>}
              {mkN > 0 && <div className="mq-warn">{bn(mkN)}টি প্রশ্নে "পরে দেখব" চিহ্ন আছে।</div>}
              <p style={{ margin: "0 0 12px", lineHeight: 1.5 }}>বাকি সময়: <b>{mmss(left)}</b>। জমা দেওয়ার পর আর বদলানো যাবে না।</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="mq-btn d" disabled={busy} onClick={submit}>{busy ? "জমা হচ্ছে..." : "হ্যাঁ, জমা দিন"}</button>
                <button className="mq-btn o" disabled={busy} onClick={() => setConfirm(false)}>না, ফিরে যান</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === "result" && result) {
    const r = result;
    const rv = (r.review || []).filter((x) => rvFilter === "all" || (rvFilter === "ok" && x.selected === x.correct) || (rvFilter === "wrong" && x.selected && x.selected !== x.correct) || (rvFilter === "none" && !x.selected));
    return wrap(
      <>
        <div className="mq-cardwrap">
          <div ref={cardRef} className="mq-card" id="mq-result-card">
            <svg className="mq-wave" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="mqw1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E0309A" /><stop offset="1" stopColor="#480078" /></linearGradient>
                <linearGradient id="mqw2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#B00070" /><stop offset="1" stopColor="#7A1BA8" /></linearGradient>
              </defs>
              <path d="M300 0 L300 56 C 250 40 200 52 150 26 C 190 30 235 10 262 0 Z" fill="url(#mqw1)" />
              <path d="M300 0 L300 34 C 262 40 238 22 214 10 C 240 8 270 4 286 0 Z" fill="url(#mqw2)" opacity=".85" />
            </svg>
            <div className="mq-ch">
              <div style={{ position: "relative" }}>
                <img src={LOGO} alt="BDNursingJobs" />
                <div className="mq-tl">Built for Your Career.</div>
              </div>
            </div>
            <div className="mq-banner">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM8.5 12.5l1.8 1.8 3.4-3.6M8.5 17.5h7" /></svg>
              <span>MCQ পরীক্ষার ফলাফল</span>
            </div>
            <div className="mq-mid">
              <div className="mq-ringbox">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#F1D5E8" strokeWidth="11" />
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#B00070" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(2 * Math.PI * 50) * Math.max(0, Math.min(1, r.total_marks > 0 ? r.obtained_marks / r.total_marks : 0))} ${2 * Math.PI * 50}`} transform="rotate(-90 60 60)" />
                </svg>
                <div className="tx"><span className="in"><span className="big">{bn(r.obtained_marks)}</span><span className="sm">/{bn(r.total_marks)}</span></span></div>
              </div>
              <div className="mq-vd" />
              <div className="mq-info">
                <div className="mq-pill">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B00070" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H4v1a3 3 0 0 0 4 3M16 6h4v1a3 3 0 0 1-4 3M12 13v4M9 20h6M10 17h4" /></svg>
                  <span>{TYPE_RESULT[r.exam_type] || "পরীক্ষার ফলাফল"}</span>
                </div>
                <div className="mq-row">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#480078" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></svg>
                  <span>{r.exam_type === "model" && r.breakdown?.length ? Array.from(new Set(r.breakdown.map((b) => b.subject).filter(Boolean))).join(", ") : r.exam_title}</span>
                </div>
                <div className="mq-row">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B00070" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" /></svg>
                  <span className="mq-cand">{r.candidate_name}</span>
                </div>
                <div className="mq-row" style={{ fontWeight: 500, fontSize: 13 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B00070" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                  <span>তারিখ: {fmtDT(r.submitted_at)}</span>
                </div>
              </div>
            </div>
            <div className="mq-st4">
              <div><span className="mq-ic" style={{ background: "#16A34A" }}>✓</span><b>{bn(r.correct)}</b>সঠিক উত্তর</div>
              <div><span className="mq-ic" style={{ background: "#DC2626" }}>✕</span><b>{bn(r.wrong)}</b>ভুল উত্তর</div>
              <div><span className="mq-ic" style={{ background: "#6D28D9" }}>?</span><b>{bn(r.unanswered)}</b>উত্তর দেননি</div>
              <div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#B00070" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" /></svg>
                <b>{bn(r.total_questions)}</b>মোট প্রশ্ন
              </div>
            </div>
            <div className="mq-strip">
              <div>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#B00070" /><path d="M7 12h10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>
                <span><b>{bn(r.negative_deducted ?? 0)}</b> নেগেটিভ কাটা</span>
              </div>
              <i />
              <div>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B00070" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                <span><b>{fmtDur(r.time_taken_seconds)}</b> সময়</span>
              </div>
            </div>
            <div className="mq-wm">bdnursingjobs.com</div>
          </div>
          <div className="mq-cardbtns">
            <button className="mq-btn grad" onClick={() => { setResult(null); showList(); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 0 1-14 5.3M4 12A8 8 0 0 1 18 6.7M18 3v4h-4M6 21v-4h4" /></svg>
              আবার পরীক্ষা দিন
            </button>
            <button className="mq-btn bo" disabled={imgBusy} onClick={saveImage}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B00070" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M3 15l5-5 4 4 3-3 6 6M12 20v-3m0 3l-2-2m2 2l2-2" /></svg>
              {imgBusy ? "অপেক্ষা করুন..." : "ছবি সেভ করুন"}
            </button>
          </div>
          {(r.passed !== null || (r.rank && r.participants > 1)) && (
            <p style={{ textAlign: "center", margin: "10px 0 0", fontSize: 14, color: "#4B3A45" }}>
              {r.passed !== null && <b style={{ color: r.passed ? "#1B7F3B" : "#B3261E" }}>{r.passed ? "উত্তীর্ণ" : "অনুত্তীর্ণ"}{r.pass_marks !== null ? ` (পাস ${bn(r.pass_marks)})` : ""}</b>}
              {r.passed !== null && r.rank && r.participants > 1 ? " · " : ""}
              {r.rank && r.participants > 1 ? <>অবস্থান: <b>{bn(r.rank)}/{bn(r.participants)}</b></> : null}
            </p>
          )}
        </div>
        {err && <div className="mq-err">{err}</div>}

        {r.breakdown && r.breakdown.length > 0 && (
          <div className="panel" style={{ marginTop: 10 }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 18 }}>বিষয়ভিত্তিক বিশ্লেষণ</h3>
            {r.breakdown.map((b) => {
              const t = b.total || 1;
              const pc = Math.round((b.correct / t) * 100);
              return (
                <div key={b.subject} className="mq-sb">
                  <div className="t"><b>{b.subject}</b><span>{bn(b.correct)}/{bn(b.total)} সঠিক · <b style={{ color: pc >= 60 ? "#1B7F3B" : pc >= 40 ? "#8A4B00" : "#B3261E" }}>{bn(pc)}%</b></span></div>
                  <div className="tr" aria-hidden="true"><i style={{ width: `${(b.correct / t) * 100}%`, background: "#1B7F3B" }} /><i style={{ width: `${(b.wrong / t) * 100}%`, background: "#B3261E" }} /><i style={{ width: `${(b.unanswered / t) * 100}%`, background: "#D9C9D3" }} /></div>
                </div>
              );
            })}
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "#6B5863" }}>সবুজ = সঠিক · লাল = ভুল · ধূসর = উত্তর দেননি। যে বিষয়ে শতকরা কম, সেখানে আরও অনুশীলন করুন।</p>
          </div>
        )}

        {r.review_available && r.review && (
          <div className="panel" style={{ marginTop: 10 }}>
            <h3 style={{ margin: "0 0 10px", fontSize: 18 }}>উত্তর ও ব্যাখ্যা</h3>
            <div className="mq-chips">
              {([["all", "সব"], ["wrong", "ভুল"], ["none", "উত্তর দেননি"], ["ok", "সঠিক"]] as const).map(([k, l]) => <button key={k} className={rvFilter === k ? "mq-chip on" : "mq-chip"} onClick={() => setRvFilter(k)}>{l}</button>)}
            </div>
            {rv.length === 0 && <p style={{ color: "#6B5863" }}>এই ধরনের কোনো প্রশ্ন নেই।</p>}
            {rv.map((x) => {
              const i = (r.review || []).indexOf(x);
              return (
                <div key={x.id} style={{ marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #F1E6ED" }}>
                  <p style={{ margin: "0 0 6px", fontWeight: 600, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{bn(i + 1)}. {x.question}</p>
                  {KEYS.map((k) => {
                    const isC = x.correct === k, isS = x.selected === k;
                    return <div key={k} className={isC ? "mq-opt ok" : isS ? "mq-opt no" : "mq-opt"} style={{ cursor: "default", minHeight: 0, padding: "6px 10px", marginBottom: 5, fontSize: 15 }}><span className="mq-key">{k}</span><span style={{ flex: 1 }}>{(x as any)[k.toLowerCase()]}</span>{isC && <b style={{ color: "#1B7F3B" }}>সঠিক</b>}{isS && !isC && <b style={{ color: "#B3261E" }}>আপনার উত্তর</b>}</div>;
                  })}
                  {!x.selected && <p style={{ margin: "2px 0 0", fontSize: 14, color: "#6B5863" }}>আপনি এই প্রশ্নের উত্তর দেননি।</p>}
                  {x.explanation && <p style={{ margin: "4px 0 0", color: "#4B3A45", lineHeight: 1.5, background: "#FDF4F9", padding: "10px 12px", borderRadius: 10 }}>ব্যাখ্যা: {x.explanation}</p>}
                </div>
              );
            })}
          </div>
        )}
        {!r.review_available && <p style={{ color: "#6B5863", marginTop: 14 }}>এই পরীক্ষায় সঠিক উত্তর ও ব্যাখ্যা এখন দেখানো হচ্ছে না। নির্ধারিত সময়ের পর দেখা যেতে পারে।</p>}
      </>
    );
  }
  return null;
}
