"use client";
import { useEffect, useState } from "react";
import { rpc, errText, bn } from "../lib/mcq";

// প্রস্তুতি: বিভাগ → বিষয় → টপিক → পড়ুন → পরীক্ষা দিন
const GROUPS = ["বাংলা", "ইংরেজি", "সাধারণ জ্ঞান", "নার্সিং টেকনিক্যাল", "গত বছরের প্রশ্ন", "মডেল টেস্ট"];
type Subj = { grp: string; subject: string; total: number; topics: { topic: string; total: number }[] };
type Q = { id: number; question: string; a: string; b: string; c: string; d: string; correct: string; explanation: string | null };
type Pick = { subject: string | null; topic: string | null; total: number };

export default function BankExam({ onStart }: { onStart: (d: any, form: { name: string; mobile: string; email: string }) => void }) {
  const [list, setList] = useState<Subj[] | null>(null);
  const [neg, setNeg] = useState(0);
  const [grp, setGrp] = useState("");
  const [sub, setSub] = useState("");
  const [study, setStudy] = useState<Pick | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [page, setPage] = useState(0);
  const [exam, setExam] = useState<Pick | null>(null);
  const [count, setCount] = useState(20);
  const [form, setForm] = useState({ name: "", mobile: "", email: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rpc<Subj[]>("mcq_study_index", {}).then((d) => setList(d || [])).catch(() => {});
    rpc<number>("mcq_bank_negative", {}).then((n) => setNeg(Number(n) || 0)).catch(() => {});
    try { const p = JSON.parse(localStorage.getItem("bnj_mcq_profile") || "null"); if (p) setForm((f) => ({ ...f, ...p })); } catch {}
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
    if (!exam) return;
    setErr(""); setBusy(true);
    try { onStart(await rpc("start_bank_exam", { p_subject: exam.subject, p_count: count, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null, p_topic: exam.topic }), form); }
    catch (e) { setErr(errText(e)); }
    setBusy(false);
  }
  const back = () => { setErr(""); if (exam) setExam(null); else if (study) setStudy(null); else if (sub) setSub(""); else setGrp(""); };

  const field = { width: "100%", padding: "9px 12px", border: "1px solid #E5D5DE", borderRadius: 10, font: "inherit", background: "#fff", color: "inherit" } as const;
  const row = (p: Pick, label: string, open?: () => void) => (
    <div key={label} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: "8px 0", borderBottom: "1px solid #F0E4EB" }}>
      <b style={{ flex: "1 1 150px", cursor: open ? "pointer" : "default" }} onClick={open}>{label} <small>({bn(p.total)})</small></b>
      {open && <button className="mq-btn o sm" onClick={open}>টপিক</button>}
      <button className="mq-btn o sm" disabled={!p.total} onClick={() => read(p, 0)}>পড়ুন</button>
      <button className="mq-btn sm" disabled={!p.total} onClick={() => { setErr(""); setExam(p); }}>পরীক্ষা দিন</button>
    </div>
  );
  const cur = list.find((s) => s.subject === sub);
  const subs = list.filter((s) => s.grp === grp);

  return (
    <div className="panel" style={{ marginBottom: 14 }}>
      <div className="mq-chips">
        {GROUPS.map((g) => <button key={g} className={grp === g ? "mq-chip on" : "mq-chip"} onClick={() => {
          setGrp(g); setSub(""); setStudy(null); setErr(""); setExam(g === "মডেল টেস্ট" ? { subject: null, topic: null, total: all } : null);
        }}>{g}</button>)}
      </div>
      {grp && grp !== "মডেল টেস্ট" && (sub || study || exam) && <button className="mq-btn o sm" onClick={back}>← ফিরে যান</button>}

      {exam ? <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
        {!exam.total ? <p>শীঘ্রই প্রশ্ন যোগ হবে।</p> : <>
          <b>{exam.topic || exam.subject || "মডেল টেস্ট"}</b>
          <div className="mq-chips">{[10, 20, 30, 50, 100, 200].map((n) => <button key={n} className={count === n ? "mq-chip on" : "mq-chip"} onClick={() => setCount(n)}>{bn(n)}টি</button>)}</div>
          <input style={field} placeholder="আপনার নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input style={field} placeholder="মোবাইল নম্বর" inputMode="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <p style={{ margin: 0, fontSize: 14 }}>{bn(Math.min(count, exam.total))}টি প্রশ্ন · সময় {bn(Math.min(count, exam.total))} মিনিট{neg > 0 ? ` · ভুল উত্তরে ${bn(neg)} নম্বর কাটা` : ""}</p>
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
      </div> : cur ? <div>
        {row({ subject: cur.subject, topic: null, total: Number(cur.total) }, `${cur.subject} (সব)`)}
        {cur.topics.map((t) => row({ subject: cur.subject, topic: t.topic, total: Number(t.total) }, t.topic))}
      </div> : grp && grp !== "মডেল টেস্ট" && <div>
        {subs.map((s) => row({ subject: s.subject, topic: null, total: Number(s.total) }, s.subject, s.topics.length ? () => setSub(s.subject) : undefined))}
      </div>}
      {err && <div className="mq-err">{err}</div>}
    </div>
  );
}
