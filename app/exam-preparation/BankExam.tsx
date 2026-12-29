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

function SubjectRow({ name, total, onTitle, onRead, onExam }: { name: string; total: number; onTitle?: () => void; onRead: () => void; onExam: () => void }) {
  const d = PATHS.find(([r]) => r.test(name))?.[1] || BOOK;
  return (
    <div className="xr">
      <span className="xr-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={d} /></svg></span>
      <span className="xr-main" onClick={onTitle}><b>{bnName(name)}</b><small>{onTitle ? "টপিক দেখতে চাপুন" : `${bnName(name)} বিষয়ক প্রশ্ন`}</small></span>
      <button type="button" className="xr-read" disabled={!total} onClick={onRead}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={BOOK} /></svg>পড়ুন</button>
      <button type="button" className="xr-go" disabled={!total} onClick={onExam}>▶ পরীক্ষা দিন</button>
    </div>
  );
}

const BN: Record<string, string> = {
  "Medical & Surgical Nursing": "মেডিকেল ও সার্জিক্যাল নার্সিং", "Fundamentals of Nursing": "ফান্ডামেন্টালস অব নার্সিং",
  "Pediatric Nursing": "পেডিয়াট্রিক (শিশু) নার্সিং", "Obstetrics & Gynecology Nursing": "অবস্টেট্রিক ও গাইনিকোলজি নার্সিং",
  "Community Health Nursing": "কমিউনিটি হেলথ নার্সিং", "Psychiatric Nursing": "সাইকিয়াট্রিক (মানসিক স্বাস্থ্য) নার্সিং",
  "Anatomy & Physiology": "অ্যানাটমি ও ফিজিওলজি", "Pharmacology": "ফার্মাকোলজি", "Nursing Management": "নার্সিং ম্যানেজমেন্ট",
  "Research & Statistics": "গবেষণা ও পরিসংখ্যান",
};
const bnName = (n: string) => BN[n] || n;
const LIT = /সাহিত্য(?!.*ব্যাকরণ)|যুগ|গদ্য|ছদ্মনাম|পত্রিকা|চরিত্র|literature/i;
const PARTS: Record<string, [string, string]> = { "বাংলা": ["বাংলা ব্যাকরণ", "বাংলা সাহিত্য"], "ইংরেজি": ["English Grammar", "English Literature"] };
// বই/সিলেবাসের ক্রম; তালিকায় নেই এমন নাম শেষে যাবে
const ORDER = [
  "ধ্বনি ও বর্ণ","ভাষা ও বাংলা ব্যাকরণ","ণ-ত্ব ও ষ-ত্ব বিধান","সন্ধি","শব্দ ও শব্দের উৎস","পদ প্রকরণ","লিঙ্গ, বচন ও পদাশ্রিত নির্দেশক","ধাতু, প্রকৃতি ও প্রত্যয়","উপসর্গ ও অনুসর্গ","সমাস","কারক ও বিভক্তি","ক্রিয়ার কাল","বাক্য, বাচ্য ও উক্তি","যতিচিহ্ন","বানান ও বাক্য শুদ্ধি","পরিভাষা","বাগ্‌ধারা","সমার্থক ও বিপরীত শব্দ","সমোচ্চারিত শব্দ","এক কথায় প্রকাশ",
  "সাহিত্যের যুগ বিভাগ","প্রাচীন ও মধ্যযুগ","আধুনিক যুগের কবি ও সাহিত্যিক","গদ্য ও নাটক","ছদ্মনাম ও উপাধি","পত্রিকা ও সাময়িকী","উক্তি ও চরিত্র",
  "Article & Determiner","Parts of Speech","Number & Gender","Tense & Right Form of Verb","Preposition","Linkers","Voice","Narration","Degree","Transformation of Sentences","Sentence Correction","Fill in the Blanks","Spelling","Word Meaning","Synonym & Antonym","One Word Substitution","Idioms & Phrases","English Literature",
  "Anatomy & Physiology","Fundamentals of Nursing","Medical & Surgical Nursing","Pharmacology","Community Health Nursing","Pediatric Nursing","Obstetrics & Gynecology Nursing","Psychiatric Nursing","Nursing Management","Research & Statistics",
  "বাংলাদেশ বিষয়াবলি","আন্তর্জাতিক বিষয়াবলি",
];
const rank = (n: string) => { const i = ORDER.indexOf(n); return i < 0 ? ORDER.length : i; };
const MIX = ["বাংলা", "ইংরেজি", "সাধারণ জ্ঞান", "নার্সিং টেকনিক্যাল"];

type Subj = { grp: string; subject: string; total: number; topics: { topic: string; total: number }[] };
type Q = { id: number; question: string; a: string; b: string; c: string; d: string; correct: string; explanation: string | null };
type Pick = { subject: string | null; topic: string | null; total: number; group?: string };

export default function BankExam({ group: grp, onStart }: { group: string; onStart: (d: any, form: { name: string; mobile: string; email: string }) => void }) {
  const [list, setList] = useState<Subj[] | null>(null);
  const [neg, setNeg] = useState(0);
  const [sub, setSub] = useState("");
  const [study, setStudy] = useState<Pick | null>(null);
  const [qs, setQs] = useState<Q[]>([]);
  const [page, setPage] = useState(0);
  const [exam, setExam] = useState<Pick | null>(null);
  const model = grp === "মডেল টেস্ট";
  const [count, setCount] = useState(20);
  const [part, setPart] = useState(0);
  const [mix, setMix] = useState<string[]>(MIX);
  const [form, setForm] = useState({ name: "", mobile: "", email: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rpc<Subj[]>("mcq_study_index", {}).then((d) => setList(d || [])).catch(() => {});
    rpc<number>("mcq_bank_negative", {}).then((n) => setNeg(Number(n) || 0)).catch(() => {});
    try { const p = JSON.parse(localStorage.getItem("bnj_mcq_profile") || "null"); if (p) setForm((f) => ({ ...f, ...p })); } catch {}
  }, []);

  const [shared, setShared] = useState("");
  const [code, setCode] = useState("");
  // শেয়ার করা লিংক থেকে বিষয় ও প্রশ্নসংখ্যা বসানো
  useEffect(() => {
    if (!list) return;
    const q = new URLSearchParams(window.location.search);
    setCode(q.get("x") || "");
    const n = Number(q.get("n")), g = q.get("g"), s = q.get("s"), t = q.get("t");
    if ([10, 20, 30, 50, 100, 200].includes(n)) setCount(n);
    if (g && model) setMix(g.split(",").filter((x) => MIX.includes(x)));
    const found = s ? list.find((x) => x.subject === s) : null;
    if (found) {
      const total = t ? Number(found.topics.find((x) => x.topic === t)?.total || 0) : Number(found.total);
      setExam({ subject: found.subject, topic: t, total });
    }
  }, [list]);

  if (!list) return null;

  async function share() {
    const e = exam || (model ? whole : null);
    if (!e) return;
    setErr(""); setShared("");
    try {
      const x = await rpc<string>("create_shared_exam", { p_subject: e.subject, p_topic: e.topic, p_group: model ? mix.join(",") : e.group || null, p_count: count });
      setCode(x);
      const url = `${window.location.origin}/exam-preparation?tab=${encodeURIComponent(model ? "exam" : grp)}&x=${x}`;
      setShared(url);
      if (navigator.share) await navigator.share({ title: "BD Nursing Jobs MCQ পরীক্ষা", url }).catch(() => {});
      else await navigator.clipboard.writeText(url).catch(() => {});
    } catch (er) { setErr(errText(er)); }
  }
  async function goShared() {
    setErr(""); setBusy(true);
    try { onStart(await rpc("start_shared_exam", { p_code: code, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null }), form); }
    catch (er) { setErr(errText(er)); }
    setBusy(false);
  }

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
    try { onStart(await rpc("start_bank_exam", { p_subject: e.subject, p_count: count, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null, p_topic: e.topic, p_group: model ? mix.join(",") : e.group || null }), form); }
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
  const whole: Pick = { subject: null, topic: null, group: model ? undefined : grp, total: model ? list.filter((s) => mix.includes(s.grp)).reduce((n, s) => n + Number(s.total), 0) : subs.reduce((n, s) => n + Number(s.total), 0) };
  const shownExam = model ? whole : exam;
  const two = PARTS[grp];
  const picker = model && (
    <div>
      <p style={{ margin: "0 0 6px", fontWeight: 700 }}>বিষয় বেছে নিন (এক বা একাধিক)</p>
      <div className="xpick">{MIX.map((g) => <button type="button" key={g} aria-pressed={mix.includes(g)} className={mix.includes(g) ? "mq-chip on" : "mq-chip"} onClick={() => setMix((m) => m.includes(g) ? m.filter((x) => x !== g) : [...m, g])}>{mix.includes(g) ? "✓ " : ""}{g}</button>)}</div>
      <p style={{ margin: "10px 0 0", fontWeight: 700 }}>কয়টি প্রশ্ন?</p>
    </div>
  );

  return (
    <div className="panel" style={{ marginBottom: 14 }}>
      {!model && (exam || study || (sub && subs.length > 1)) && <button className="mq-btn o sm" onClick={back}>← ফিরে যান</button>}

      {shownExam ? <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
        {picker}
        {!shownExam.total ? <p>{model && !mix.length ? "অন্তত একটি বিষয় বেছে নিন।" : "শীঘ্রই প্রশ্ন যোগ হবে।"}</p> : <>
          {!model && <b>{bnName(shownExam.topic || "") || bnName(shownExam.subject || "") || (shownExam.group ? `${shownExam.group}: সব টপিক মিলিয়ে পরীক্ষা` : "")}</b>}
          <div className="mq-chips">{[10, 20, 30, 50, 100, 200].map((n) => <button key={n} className={count === n ? "mq-chip on" : "mq-chip"} onClick={() => setCount(n)}>{bn(n)}টি</button>)}</div>
          <input style={field} placeholder="আপনার নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input style={field} placeholder="মোবাইল নম্বর" inputMode="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <p style={{ margin: 0, fontSize: 14 }}>{bn(Math.min(count, shownExam.total))}টি প্রশ্ন · সময় {bn(Math.min(count, shownExam.total))} মিনিট{neg > 0 ? ` · ভুল উত্তরে ${bn(neg)} নম্বর কাটা` : ""}</p>
          <button className="mq-btn" disabled={busy} onClick={go}>{busy ? "..." : "পরীক্ষা শুরু করুন"}</button>
          <button type="button" className="xshare" onClick={share}>🔗 এই পরীক্ষার লিংক শেয়ার করুন</button>
          
        </>}
      </div> : study ? <div style={{ marginTop: 8 }}>
        <h3 className="xh">{bnName(study.topic || study.subject || "")}</h3>
        {busy && <p>লোড হচ্ছে...</p>}
        {qs.map((q, i) => <div key={q.id} className="xq">
          <p className="xq-t"><span>{bn(page * 20 + i + 1)}</span>{q.question}</p>
          {(["a", "b", "c", "d"] as const).map((k) => <div key={k} className={q.correct === k.toUpperCase() ? "xo ok" : "xo"}><i>{k.toUpperCase()}</i><span>{q[k]}</span>{q.correct === k.toUpperCase() && <b>✓</b>}</div>)}
          {q.explanation && <p className="xq-ex"><b>ব্যাখ্যা:</b> {q.explanation}</p>}
        </div>)}
        <div className="xpg">
          {page > 0 ? <button type="button" onClick={() => { read(study, page - 1); window.scrollTo({ top: 0 }); }}>‹ আগের পৃষ্ঠা</button> : <span />}
          {(page + 1) * 20 < study.total ? <button type="button" onClick={() => { read(study, page + 1); window.scrollTo({ top: 0 }); }}>পরের পৃষ্ঠা ›</button> : <span />}
          <button type="button" className="go" onClick={() => setExam(study)}>পরীক্ষা দিন</button>
        </div>
      </div> : <div>
        {cur && two && <div className="xpart">{two.map((n, k) => <button type="button" key={n} className={part === k ? "on" : ""} onClick={() => setPart(k)}>{n}</button>)}</div>}
        {cur ? <>
          {cur.topics.filter((t) => !two || Number(LIT.test(t.topic)) === part).sort((a, b) => rank(a.topic) - rank(b.topic)).map((t) => row({ subject: cur.subject, topic: t.topic, total: Number(t.total) }, t.topic))}
          {!cur.topics.length && row({ subject: cur.subject, topic: null, total: Number(cur.total) }, cur.subject)}
        </> : [...subs].sort((a, b) => rank(a.subject) - rank(b.subject)).filter((s) => grp !== "সাধারণ জ্ঞান" || Number(s.total) > 0 || /বাংলাদেশ|আন্তর্জাতিক/.test(s.subject)).map((s) => row({ subject: s.subject, topic: null, total: Number(s.total) }, s.subject, s.topics.length ? () => setSub(s.subject) : undefined))}
      </div>}
      {code && <div className="xfriend">
        <b>একই প্রশ্নের পরীক্ষা (বন্ধুদের সাথে)</b>
        {shared && <p>লিংক: {shared}</p>}
        <input style={field} placeholder="আপনার নাম" value={form.name} onChange={(ev) => setForm({ ...form, name: ev.target.value })} />
        <input style={field} placeholder="মোবাইল নম্বর" inputMode="tel" value={form.mobile} onChange={(ev) => setForm({ ...form, mobile: ev.target.value })} />
        <button type="button" className="mq-btn" disabled={busy} onClick={goShared}>এই পরীক্ষা শুরু করুন</button>
      </div>}
      {err && <div className="mq-err">{err}</div>}
    </div>
  );
}
