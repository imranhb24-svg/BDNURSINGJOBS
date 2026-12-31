"use client";
import StartBox from "./StartBox";
import { SLUG, groupOf, code, examUrl } from "./links";
import { useEffect, useState } from "react";
import { rpc, errText, bn } from "../lib/mcq";
import { TAXONOMY, SUBJECTS } from "../lib/qbank";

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
      <span className="xr-ic" aria-hidden="true">{topicIcon(name) ? <span style={{ fontSize: 20, lineHeight: 1 }}>{topicIcon(name)}</span> : <svg viewBox="0 0 24 24"><path d={d} /></svg>}</span>
      <span className="xr-main" onClick={onTitle}><b>{bnName(name)}</b><small>{onTitle ? "টপিক দেখতে চাপুন" : `${bn(total)}টি প্রশ্ন`}</small></span>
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
  "Fundamentals of Nursing and Nursing Procedures": "ফান্ডামেন্টালস অব নার্সিং ও নার্সিং প্রসিডিউর",
  "Medical-Surgical Nursing": "মেডিকেল-সার্জিক্যাল নার্সিং",
  "Anatomy, Physiology and Pathology": "অ্যানাটমি, ফিজিওলজি ও প্যাথলজি",
  "Maternal, Obstetric and Reproductive Health Nursing": "মাতৃ, প্রসূতি ও প্রজনন স্বাস্থ্য নার্সিং",
  "Child Health and Pediatric Nursing": "শিশু স্বাস্থ্য ও পেডিয়াট্রিক নার্সিং",
  "Community Health and Public Health Nursing": "কমিউনিটি হেলথ ও জনস্বাস্থ্য নার্সিং",
  "Mental Health and Psychiatric Nursing": "মানসিক স্বাস্থ্য ও সাইকিয়াট্রিক নার্সিং",
  "Emergency, Critical Care and First Aid Nursing": "ইমার্জেন্সি, ক্রিটিক্যাল কেয়ার ও প্রাথমিক চিকিৎসা নার্সিং",
  "Nursing Management, Education, Research, Ethics and Professional Practice": "নার্সিং ম্যানেজমেন্ট, শিক্ষা, গবেষণা, নৈতিকতা ও পেশাগত চর্চা",
};
const bnName = (n: string) => BN[n] || n;
const PARTS: Record<string, string[]> = { "বাংলা": ["বাংলা ব্যাকরণ", "বাংলা সাহিত্য"], "ইংরেজি": ["English Grammar", "English Literature"], "সাধারণ জ্ঞান": ["বাংলাদেশ", "আন্তর্জাতিক", "বিজ্ঞান ও ICT"] };
// নির্ধারিত টপিক তালিকার কোথায় পরের ভাগ শুরু
const CUTS: Record<string, number[]> = { "বাংলা": [10], "ইংরেজি": [12], "সাধারণ জ্ঞান": [5, 10] };
const PART_LOOK: Record<string, [string, string, string]> = {
  "বাংলা ব্যাকরণ": ["✍️", "#E9D9FF", "ব্যাকরণ ও বানান"], "বাংলা সাহিত্য": ["📚", "#FFDDB8", "কবি ও রচনা"],
  "English Grammar": ["Aa", "#CDF2D5", "Rules ও Usage"], "English Literature": ["🖋️", "#CFE6FF", "Writers ও Works"],
  "বাংলাদেশ": ["🇧🇩", "#CDF2D5", "ইতিহাস ও বিষয়াবলি"], "আন্তর্জাতিক": ["🌍", "#CFE6FF", "বিশ্ব বিষয়াবলি"], "বিজ্ঞান ও ICT": ["🔬", "#FFDDB8", "বিজ্ঞান ও প্রযুক্তি"],
};
// টপিকের ক্রম অনুযায়ী ছোট আইকন
const TOPIC_ICONS: Record<string, string[]> = {
  "বাংলা": ["🔤", "🔗", "👥", "🎯", "🧩", "⏳", "✅", "🔁", "💬", "🦉", "🏛️", "🪶", "🎭", "👤", "🏆"],
  "English": ["🧱", "⏰", "🔄", "🗣️", "🅰️", "📍", "🏗️", "🔀", "✅", "📊", "🔁", "💬", "🏛️", "✒️", "📖", "🏆"],
  "Nursing Technical": ["🩺", "🏥", "🫀", "💊", "🤰", "👶", "🏘️", "🧠", "🚑", "📋"],
  "General Knowledge": ["🇧🇩", "⚖️", "🗺️", "💰", "📰", "🏺", "🏢", "🤝", "🏙️", "🌐", "🔬", "💻"],
};
const topicIcon = (name: string) => {
  for (const [s, list] of Object.entries(TOPIC_ICONS)) { const i = TAXONOMY[s]?.findIndex((t) => t.name === name) ?? -1; if (i >= 0) return list[i]; }
  return "";
};
// বিষয়ের ক্রম; তালিকায় নেই এমন নাম শেষে যাবে
const rank = (n: string) => { const i = SUBJECTS.indexOf(n); return i < 0 ? SUBJECTS.length : i; };
const PER = [5, 10, 15, 20, 25, 30, 40, 50];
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
  const [per, setPer] = useState<Record<string, number>>({});
  const perOf = (g: string) => per[g] ?? 5;
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rpc<Subj[]>("mcq_study_index", {}).then((d) => setList(d || [])).catch(() => {});
    rpc<number>("mcq_bank_negative", {}).then((n) => setNeg(Number(n) || 0)).catch(() => {});
    try { const p = JSON.parse(localStorage.getItem("bnj_mcq_profile") || "null"); if (p) setForm((f) => ({ ...f, ...p })); } catch {}
  }, []);

  const [shared, setShared] = useState("");
  // শেয়ার করা লিংক থেকে বিষয় ও প্রশ্নসংখ্যা বসানো
  useEffect(() => {
    if (!list) return;
    const q = new URLSearchParams(window.location.search);
    const [slug, h, num] = (q.get("q") || "").split("-");
    if (slug && groupOf(slug) === grp) {
      if ([10, 20, 30, 50, 100].includes(Number(num))) setCount(Number(num));
      if (h === "all") {
        setExam({ subject: null, topic: null, group: grp, total: list.filter((x) => x.grp === grp).reduce((n, x) => n + Number(x.total), 0) });
      } else {
        for (const x of list) {
          if (code(x.subject, null) === h) { setExam({ subject: x.subject, topic: null, total: Number(x.total) }); break; }
          const t = x.topics.find((y) => code(x.subject, y.topic) === h);
          if (t) { setExam({ subject: x.subject, topic: t.topic, total: Number(t.total) }); break; }
        }
      }
      return;
    }
    const n = Number(q.get("n")), g = q.get("g"), s = q.get("s"), t = q.get("t");
    if ([10, 20, 30, 50, 100].includes(n)) setCount(n);
    if (g && model) {
      const names = g.split(","), nums = (q.get("c") || "").split(",").map(Number);
      setMix(names.filter((x) => MIX.includes(x)));
      setPer(Object.fromEntries(names.map((x, i) => [x, PER.includes(nums[i]) ? nums[i] : 5])));
    }
    const found = s ? list.find((x) => x.subject === s) : null;
    if (found) {
      const total = t ? Number(found.topics.find((x) => x.topic === t)?.total || 0) : Number(found.total);
      setExam({ subject: found.subject, topic: t, total });
    }
  }, [list]);

  // ফোনের ব্যাক বাটন চাপলে একই বিভাগের টপিক তালিকায় ফিরবে
  const deep = !!(study || exam || sub);
  useEffect(() => {
    if (!deep) return;
    if (!window.history.state?.bank) window.history.pushState({ ...window.history.state, bank: true }, "");
    const pop = () => { setErr(""); setStudy(null); setExam(null); setSub(""); };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [deep]);

  if (!list) return null;

  async function share() {
    const e = exam || (model ? whole : null);
    if (!e) return;
    const url = model
      ? examUrl(`mt=${mix.map((g) => `${SLUG[g]}${perOf(g)}`).join("-")}`)
      : examUrl(`q=${SLUG[grp]}-${e.subject ? code(e.subject, e.topic) : "all"}-${count}`);
    try {
      if (navigator.share) await navigator.share({ title: "BDNursingJobs MCQ পরীক্ষা", url });
      else { await navigator.clipboard.writeText(url); setShared("লিংক কপি হয়েছে"); }
    } catch {}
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
    if (model && asked > 100) return setErr("মোট প্রশ্ন ১০০টির বেশি হবে না।");
    setErr(""); setBusy(true);
    if (model) {
      try { onStart(await rpc("start_model_test", { p_parts: Object.fromEntries(mix.map((g) => [g, perOf(g)])), p_name: form.name, p_mobile: form.mobile, p_email: form.email || null }), form); }
      catch (e) { setErr(errText(e)); }
      return setBusy(false);
    }
    try { onStart(await rpc("start_bank_exam", { p_subject: e.subject, p_count: count, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null, p_topic: e.topic, p_group: model ? mix.join(",") : e.group || null }), form); }
    catch (e) { setErr(errText(e)); }
    setBusy(false);
  }
  const back = () => { setErr(""); if (exam && study) setExam(null); else if (window.history.state?.bank) window.history.back(); else { setExam(null); setStudy(null); setSub(""); } };

  const field = { width: "100%", padding: "9px 12px", border: "1px solid #E5D5DE", borderRadius: 10, font: "inherit", background: "#fff", color: "inherit" } as const;
  const row = (p: Pick, label: string, open?: () => void) => (
    <SubjectRow key={label} name={label} total={p.total} onTitle={open} onRead={() => read(p, 0)} onExam={() => { setErr(""); setExam(p); }} />
  );
  const subs = list.filter((s) => s.grp === grp);
  const cur = list.find((s) => s.subject === (grp === "সাধারণ জ্ঞান" ? "General Knowledge" : subs.length === 1 ? subs[0].subject : sub));
  const whole: Pick = { subject: null, topic: null, group: model ? undefined : grp, total: model ? list.filter((s) => mix.includes(s.grp)).reduce((n, s) => n + Number(s.total), 0) : subs.reduce((n, s) => n + Number(s.total), 0) };
  const shownExam = model ? whole : exam;
  const two = PARTS[grp];
  const availOf = (g: string) => list.filter((s) => s.grp === g).reduce((n, s) => n + Number(s.total), 0);
  const asked = mix.reduce((n, g) => n + perOf(g), 0);
  const planned = model ? mix.reduce((n, g) => n + Math.min(perOf(g), availOf(g)), 0) : Math.min(count, shownExam?.total || 0);
  const picker = model && (
    <div>
      <p style={{ margin: "0 0 6px", fontWeight: 700 }}>বিষয় বেছে নিন (এক বা একাধিক)</p>
      <div className="xpick">{MIX.map((g) => <button type="button" key={g} aria-pressed={mix.includes(g)} className={mix.includes(g) ? "mq-chip on" : "mq-chip"} onClick={() => setMix((m) => m.includes(g) ? m.filter((x) => x !== g) : [...m, g])}>{mix.includes(g) ? "✓ " : ""}{g}</button>)}</div>
      <p style={{ margin: "10px 0 6px", fontWeight: 700 }}>কোন বিষয় থেকে কয়টি প্রশ্ন?</p>
      <div style={{ display: "grid", gap: 6 }}>{mix.map((g) => <label key={g} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <span>{g}</span>
        <select style={{ ...field, width: 110 }} value={perOf(g)} onChange={(e) => setPer((o) => ({ ...o, [g]: Number(e.target.value) }))}>{PER.map((n) => <option key={n} value={n}>{bn(n)}টি</option>)}</select>
      </label>)}</div>
    </div>
  );

  return (
    <div className="panel" style={{ marginBottom: 14 }}>
      {!model && (exam || study || (sub && subs.length > 1)) && <button className="mq-btn o sm" onClick={back}>← ফিরে যান</button>}

      {shownExam ? <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
        {picker}
        {!shownExam.total ? <p>{model && !mix.length ? "অন্তত একটি বিষয় বেছে নিন।" : "শীঘ্রই প্রশ্ন যোগ হবে।"}</p> : <>
          {!model && <b>{bnName(shownExam.topic || "") || bnName(shownExam.subject || "") || (shownExam.group ? `${shownExam.group}: সব টপিক মিলিয়ে পরীক্ষা` : "")}</b>}
          {!model && <div className="mq-chips">{[10, 20, 30, 50, 100].map((n) => <button key={n} className={count === n ? "mq-chip on" : "mq-chip"} onClick={() => setCount(n)}>{bn(n)}টি</button>)}</div>}
          <p style={{ margin: 0, fontSize: 14 }}>{bn(planned)}টি প্রশ্ন · সময় {bn(planned)} মিনিট{neg > 0 ? ` · ভুল উত্তরে ${bn(neg)} নম্বর কাটা` : ""}</p>
          <StartBox form={form} setForm={setForm} onGo={go} onShare={share} shared={shared} busy={busy} />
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
        {cur && two && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 8, marginBottom: 10 }}>{two.map((n, k) => {
          const [ic, bg, note] = PART_LOOK[n], on = part === k;
          return <button type="button" key={n} aria-pressed={on} onClick={() => setPart(k)} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 64, padding: 8, textAlign: "left", font: "inherit", cursor: "pointer", borderRadius: 16, color: "#24101C", border: on ? "2px solid #9A0064" : "1px solid #F0E1EA", background: on ? "#FDE8F4" : "#fff", boxShadow: "0 8px 20px -10px #7a005038" }}>
            <span aria-hidden="true" style={{ width: 36, height: 36, flex: "none", borderRadius: "50%", display: "grid", placeItems: "center", background: bg, fontSize: 17, fontWeight: 700 }}>{ic}</span>
            <span style={{ minWidth: 0, lineHeight: 1.3 }}><b style={{ display: "block", fontSize: 15 }}>{n}</b><small style={{ fontSize: 11, color: "#6F5965" }}>{note}</small></span>
          </button>;
        })}</div>}
        {cur ? <>
          {(TAXONOMY[cur.subject]
            // নির্ধারিত বিষয়ে শুধু নির্ধারিত মূল টপিক, নির্দিষ্ট ক্রমে
            ? TAXONOMY[cur.subject].filter((_, i) => !two || (CUTS[grp] || []).filter((c) => i >= c).length === part).map((x) => ({ topic: x.name, total: cur.topics.find((t) => t.topic === x.name)?.total || 0 }))
            : cur.topics
          ).map((t) => row({ subject: cur.subject, topic: t.topic, total: Number(t.total) }, t.topic))}
          {!TAXONOMY[cur.subject] && !cur.topics.length && row({ subject: cur.subject, topic: null, total: Number(cur.total) }, cur.subject)}
        </> : [...subs].sort((a, b) => rank(a.subject) - rank(b.subject)).filter((s) => grp !== "সাধারণ জ্ঞান" || Number(s.total) > 0 || /বাংলাদেশ|আন্তর্জাতিক/.test(s.subject)).map((s) => row({ subject: s.subject, topic: null, total: Number(s.total) }, s.subject, s.topics.length ? () => setSub(s.subject) : undefined))}
      </div>}
      {err && <div className="mq-err">{err}</div>}
    </div>
  );
}
