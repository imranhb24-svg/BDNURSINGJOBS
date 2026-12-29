"use client";
import { useEffect, useState } from "react";
import { rpc, errText, bn } from "../lib/mcq";

// প্রস্তুতি: বিভাগ → বিষয় → টপিক → পড়ুন → পরীক্ষা দিন
export const GROUPS = ["বাংলা", "ইংরেজি", "সাধারণ জ্ঞান", "নার্সিং টেকনিক্যাল", "গত বছরের প্রশ্ন", "মডেল টেস্ট"];
// আগে থেকে থাকা পরীক্ষাগুলো কোন বিভাগে দেখাবে
export function groupsOf(e: { exam_type: string; subject: string | null; title: string }): string[] {
  const t = `${e.subject || e.title}`.toLowerCase();
  const g: string[] = [];
  if (e.exam_type === "previous_year") g.push("গত বছরের প্রশ্ন");
  if (e.exam_type === "model") g.push("মডেল টেস্ট");
  if (/বাংলা(?!দেশ)|bangla/.test(t)) g.push("বাংলা");
  else if (/english|ইংরেজি/.test(t)) g.push("ইংরেজি");
  else if (/সাধারণ জ্ঞান|general knowledge|বাংলাদেশ|আন্তর্জাতিক|ict|কম্পিউটার/.test(t)) g.push("সাধারণ জ্ঞান");
  else if (!g.length) g.push("নার্সিং টেকনিক্যাল");
  return g;
}
const PATHS: [RegExp, string][] = [
  [/মেডিকেল|সার্জিক|medical|surg/i, "M6 3v6a5 5 0 0 0 10 0V3M11 14v2a5 5 0 0 0 10 0v-2M21 12a2 2 0 1 1 0-.1"],
  [/ফান্ডা|ফাডা|fundament/i, "M3 9q9-6 18 0l-3 10H6zM12 10v6M9 13h6"],
  [/পেডিয়া|শিশু|pedia|paedia|child/i, "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9 11h.1M15 11h.1M9 15q3 2 6 0M12 4q3 1 1 3"],
  [/অবস|গাইনি|গাইনে|মিডওয়াই|obs|gyn|midwif/i, "M10 3a2.5 2.5 0 1 0 .1 0M9 10q-2 3-1 7v4h5v-5q4 0 3-4t-5-3"],
  [/কমিউনিটি|community/i, "M12 5a3 3 0 1 0 .1 0M5 9a2 2 0 1 0 .1 0M19 9a2 2 0 1 0 .1 0M7 20q0-7 5-7t5 7M2 19q0-5 4-5M22 19q0-5-4-5"],
];
const BOOK = "M12 6Q8 3 3 5v14q5-2 9 1 4-3 9-1V5q-5-2-9 1zM12 6v14";
export type Auto = { mode: "read" | "exam"; subject: string; total: number };

function SubjectRow({ name, total, onTitle, onRead, onExam }: { name: string; total: number; onTitle?: () => void; onRead: () => void; onExam: () => void }) {
  const d = PATHS.find(([r]) => r.test(name))?.[1] || BOOK;
  return (
    <div className="xr">
      <span className="xr-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={d} /></svg></span>
      <span className="xr-main" onClick={onTitle}><b>{name} <em>({bn(total)})</em></b><small>{onTitle ? "টপিক দেখতে চাপুন" : `${name} বিষয়ক প্রশ্ন`}</small></span>
      <button type="button" className="xr-read" disabled={!total} onClick={onRead}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={BOOK} /></svg>পড়ুন</button>
      <button type="button" className="xr-go" disabled={!total} onClick={onExam}>▶ পরীক্ষা দিন</button>
    </div>
  );
}

export function NursingSubjects({ onPick }: { onPick: (a: Auto) => void }) {
  const [list, setList] = useState<Subj[]>([]);
  useEffect(() => { rpc<Subj[]>("mcq_study_index", {}).then((d) => setList((d || []).filter((s) => s.grp === "নার্সিং টেকনিক্যাল"))).catch(() => {}); }, []);
  return <div className="xl">{list.map((s) => <SubjectRow key={s.subject} name={s.subject} total={Number(s.total)} onRead={() => onPick({ mode: "read", subject: s.subject, total: Number(s.total) })} onExam={() => onPick({ mode: "exam", subject: s.subject, total: Number(s.total) })} />)}</div>;
}

type Subj = { grp: string; subject: string; total: number; topics: { topic: string; total: number }[] };
type Q = { id: number; question: string; a: string; b: string; c: string; d: string; correct: string; explanation: string | null };
type Pick = { subject: string | null; topic: string | null; total: number; group?: string };

export default function BankExam({ group: grp, onStart, auto }: { group: string; auto?: Auto | null; onStart: (d: any, form: { name: string; mobile: string; email: string }) => void }) {
  const [list, setList] = useState<Subj[] | null>(null);
  const [neg, setNeg] = useState(0);
  const [sub, setSub] = useState("");
  const [study, setStudy] = useState<Pick | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [page, setPage] = useState(0);
  const [exam, setExam] = useState<Pick | null>(null);
  const model = grp === "মডেল টেস্ট";
  const [count, setCount] = useState(20);
  const [form, setForm] = useState({ name: "", mobile: "", email: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rpc<Subj[]>("mcq_study_index", {}).then((d) => setList(d || [])).catch(() => {});
    rpc<number>("mcq_bank_negative", {}).then((n) => setNeg(Number(n) || 0)).catch(() => {});
    try { const p = JSON.parse(localStorage.getItem("bnj_mcq_profile") || "null"); if (p) setForm((f) => ({ ...f, ...p })); } catch {}
  }, []);

  useEffect(() => {
    if (!auto) return;
    const p: Pick = { subject: auto.subject, topic: null, total: auto.total };
    if (auto.mode === "read") read(p, 0); else setExam(p);
  }, []);

  if (!list) return null;
  const all = list.reduce((n, s) => n + Number(s.total), 0);

  async function read(p: Pick, pg: number) {
    setErr(""); setExam(null); setStudy(p); setPage(pg); setBusy(true); setQs([]);
    try { setQs((await rpc<Q[]>("mcq_study_questions", { p_subject: p.subject, p_topic: p.topic, p_page: pg })) || []); }
    catch (e) { setErr(errText(e)); }
    setBusy(false);
  }
  async function go() {
    const e = exam || (model ? whole : null);
    if (!e) return;
    setErr(""); setBusy(true);
    try { onStart(await rpc("start_bank_exam", { p_subject: e.subject, p_count: count, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null, p_topic: e.topic, p_group: e.group || null }), form); }
    catch (e) { setErr(errText(e)); }
    setBusy(false);
  }
  const back = () => { setErr(""); if (exam) setExam(null); else if (study) setStudy(null); else setSub(""); };

  const field = { width: "100%", padding: "9px 12px", border: "1px solid #E5D5DE", borderRadius: 10, font: "inherit", background: "#fff", color: "inherit" } as const;
  const row = (p: Pick, label: string, open?: () => void) => (
    <SubjectRow key={label} name={label} total={p.total} onTitle={open} onRead={() => read(p, 0)} onExam={() => { setErr(""); setExam(p); }} />
  );
  const subs = list.filter((s) => s.grp === grp);
  const cur = list.find((s) => s.subject === (subs.length === 1 ? subs[0].subject : sub));
  const whole: Pick = { subject: null, topic: null, group: model ? undefined : grp, total: model ? all : subs.reduce((n, s) => n + Number(s.total), 0) };
  const shownExam = model ? whole : exam;

  return (
    <div className="panel" style={{ marginBottom: 14 }}>
      {!model && (exam || study || (sub && subs.length > 1)) && <button className="mq-btn o sm" onClick={back}>← ফিরে যান</button>}

      {shownExam ? <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
        {!shownExam.total ? <p>শীঘ্রই প্রশ্ন যোগ হবে।</p> : <>
          <b>{shownExam.topic || shownExam.subject || (shownExam.group ? `${shownExam.group}: সব টপিক মিলিয়ে পরীক্ষা` : "মডেল টেস্ট")}</b>
          <div className="mq-chips">{[10, 20, 30, 50, 100, 200].map((n) => <button key={n} className={count === n ? "mq-chip on" : "mq-chip"} onClick={() => setCount(n)}>{bn(n)}টি</button>)}</div>
          <input style={field} placeholder="আপনার নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input style={field} placeholder="মোবাইল নম্বর" inputMode="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <p style={{ margin: 0, fontSize: 14 }}>{bn(Math.min(count, shownExam.total))}টি প্রশ্ন · সময় {bn(Math.min(count, shownExam.total))} মিনিট{neg > 0 ? ` · ভুল উত্তরে ${bn(neg)} নম্বর কাটা` : ""}</p>
          <button className="mq-btn" disabled={busy} onClick={go}>{busy ? "..." : "পরীক্ষা শুরু করুন"}</button>
        </>}
      </div> : study ? <div style={{ marginTop: 8 }}>
        <b>{study.topic || study.subject}</b>
        {busy && <p>লোড হচ্ছে...</p>}
        {qs.map((q, i) => <div key={q.id} style={{ padding: "10px 0", borderBottom: "1px solid #F0E4EB" }}>
          <b>{bn(page * 20 + i + 1)}. {q.question}</b>
          {(["a", "b", "c", "d"] as const).map((k) => <div key={k} style={q.correct === k.toUpperCase() ? { color: "#1B7F3B", fontWeight: 700 } : undefined}>{k.toUpperCase()}. {q[k]}{q.correct === k.toUpperCase() ? " ✓" : ""}</div>)}
          {q.explanation && <p style={{ margin: "4px 0 0", background: "#FDF4F9", color: "#4B3A45", padding: "8px 10px", borderRadius: 10 }}>ব্যাখ্যা: {q.explanation}</p>}
        </div>)}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
          {page > 0 && <button className="mq-btn o sm" onClick={() => read(study, page - 1)}>আগের পৃষ্ঠা</button>}
          {(page + 1) * 20 < study.total && <button className="mq-btn o sm" onClick={() => read(study, page + 1)}>পরের পৃষ্ঠা</button>}
          <button className="mq-btn sm" onClick={() => setExam(study)}>পড়া শেষ, পরীক্ষা দিন</button>
        </div>
      </div> : <div>
        {(!sub || subs.length === 1) && <button className="mq-btn" style={{ width: "100%", marginBottom: 6 }} disabled={!whole.total} onClick={() => { setErr(""); setExam(whole); }}>পূর্ণাঙ্গ পরীক্ষা (সব টপিক) · {bn(whole.total)}টি প্রশ্ন</button>}
        {cur ? <>
          {subs.length > 1 && row({ subject: cur.subject, topic: null, total: Number(cur.total) }, `${cur.subject} (সব)`)}
          {cur.topics.map((t) => row({ subject: cur.subject, topic: t.topic, total: Number(t.total) }, t.topic))}
        </> : subs.map((s) => row({ subject: s.subject, topic: null, total: Number(s.total) }, s.subject, s.topics.length ? () => setSub(s.subject) : undefined))}
      </div>}
      {err && <div className="mq-err">{err}</div>}
    </div>
  );
}
