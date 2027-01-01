"use client";
import StartBox from "./StartBox";
import { SLUG, groupOf, examUrl, code } from "./links";
import { useEffect, useState, type ReactNode } from "react";
import Icon from "../account/Icon";
import { rpc, errText, bn } from "../lib/mcq";
import { TAXONOMY } from "../lib/qbank";

type Info = Record<string, { total: number; topics: { t: string; n: number }[] }>;
const SUBJECTS = [
  { g: "বাংলা", name: "বাংলা", note: "ব্যাকরণ ও সাহিত্য", mark: "অ", c: "#A4006B" },
  { g: "ইংরেজি", name: "English", note: "Grammar ও Literature", mark: "A", c: "#D6338F" },
  { g: "সাধারণ জ্ঞান", name: "সাধারণ জ্ঞান", note: "বাংলাদেশ ও আন্তর্জাতিক", mark: "জ", c: "#6A1B5E" },
  { g: "নার্সিং টেকনিক্যাল", name: "Nursing Technical", note: "নার্সিংয়ের মূল বিষয়সমূহ", mark: "✚", c: "#EF7FB8" },
];
export default function ModelTest({ onStart }: { onStart: (d: any, form: { name: string; mobile: string; email: string }) => void }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [neg, setNeg] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [byTopic, setByTopic] = useState<Record<string, boolean>>({});
  const [topics, setTopics] = useState<Record<string, string[]>>({});
  const [marks, setMarks] = useState(20);
  const [custom, setCustom] = useState<Record<string, number> | null>(null);
  const [failed, setFailed] = useState(false);
  const [premium, setPremium] = useState(false);
  const [minutes, setMinutes] = useState("");
  const [form, setForm] = useState({ name: "", mobile: "", email: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [shared, setShared] = useState("");

  function load() {
    setErr(""); setFailed(false);
    // MCQ পাতার একই উৎস থেকে বিষয় ও টপিক, তাই দুই জায়গায় একই তালিকা
    return rpc<{ grp: string; subject: string; total: number; topics: { topic: string; total: number }[] }[]>("mcq_study_index", {}).then((list) => {
      const d: Info = {};
      for (const x of list || []) {
        const g = (d[x.grp] ||= { total: 0, topics: [] });
        g.total += Number(x.total) || 0;
        const order = (TAXONOMY[x.subject] || []).map((t) => t.name);
        const at = (t: string) => (order.indexOf(t) + 1) || 999;
        for (const t of [...x.topics].sort((a, b) => at(a.topic) - at(b.topic))) {
          const had = g.topics.find((y) => y.t === t.topic.trim());
          if (had) had.n += Number(t.total) || 0; else g.topics.push({ t: t.topic.trim(), n: Number(t.total) || 0 });
        }
      }
      setInfo(d); return d;
    }).catch(() => { setFailed(true); return null; });
  }
  useEffect(() => {
    // শেয়ার করা লিংক: ?mt=english-gk&n=40&t=english:কোড.কোড (পুরনো mt=english10-gk5 লিংকও চলে)
    const q = new URLSearchParams(window.location.search);
    const parts = (q.get("mt") || "").split("-").map((x) => x.match(/^([a-z]+)(\d*)$/)).filter(Boolean) as RegExpMatchArray[];
    const linked = parts.map((x) => [groupOf(x[1]) || "", Number(x[2]) || 0] as const).filter(([g]) => SUBJECTS.some((s) => s.g === g));
    if (linked.length) {
      setPicked(SUBJECTS.map((s) => s.g).filter((g) => linked.some(([x]) => x === g)));
      const n = Number(q.get("n")) || linked.reduce((a, [, c]) => a + c, 0);
      if (n > 0) setMarks(Math.min(100, Math.floor(n)));
      if (!q.get("n") && linked.every(([, c]) => c > 0)) setCustom(Object.fromEntries(linked));
    }
    load().then((d) => {
      if (!d) return;
      (q.get("t") || "").split("_").filter(Boolean).forEach((part) => {
        const [slug, codes = ""] = part.split(":"); const g = groupOf(slug);
        if (!g) return;
        const want = codes.split(".");
        setByTopic((p) => ({ ...p, [g]: true }));
        setTopics((p) => ({ ...p, [g]: (d[g]?.topics || []).filter((x) => want.includes(code(g, x.t))).map((x) => x.t) }));
      });
    });
    rpc<number>("mcq_bank_negative", {}).then((n) => setNeg(Number(n) || 0)).catch(() => {});
    fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"action":"me"}' })
      .then((r) => r.json()).then((d: any) => setPremium(!!d.premium)).catch(() => {});
    try {
      const p = JSON.parse(localStorage.getItem("bnj_mcq_profile") || "null"); if (p) setForm((f) => ({ ...f, ...p }));
      setMinutes(localStorage.getItem("bnj_minutes") || "");
    } catch {}
  }, []);

  const touch = () => { setErr(""); setShared(""); };
  const none = (g: string) => !!info && !info[g]?.total;
  const chosen = SUBJECTS.filter((s) => picked.includes(s.g) && !none(s.g));
  const toggle = (g: string) => { setCustom((c) => (c && !c[g] ? { ...c, [g]: 5 } : c)); setPicked((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g])); touch(); };
  const usable = SUBJECTS.filter((s) => info && !none(s.g)).map((s) => s.g);
  const allOn = usable.length > 0 && usable.every((g) => picked.includes(g));
  const toggleTopic = (g: string, t: string) => {
    setTopics((p) => { const a = p[g] || []; return { ...p, [g]: a.includes(t) ? a.filter((x) => x !== t) : [...a, t] }; }); touch();
  };

  // সমান ভাগ; বাকি নম্বর উপরের ক্রমে একটি করে
  const share1 = (i: number) => (chosen.length ? Math.floor(marks / chosen.length) + (i < marks % chosen.length ? 1 : 0) : 0);
  const marksOf = (i: number) => (custom ? custom[chosen[i].g] || 0 : share1(i));
  const total = custom ? chosen.reduce((a, _, i) => a + marksOf(i), 0) : marks;
  const num = (v: string) => Math.min(100, Number(v.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/\D/g, "")));
  // একটি বিষয়ের নম্বর বদলালে মোট নম্বর যোগফল থেকে হয়
  const setOne = (g: string, v: number) => { setCustom(Object.fromEntries(chosen.map((s, i) => [s.g, s.g === g ? Math.max(0, Math.min(100, v)) : marksOf(i)]))); touch(); };
  const setAll = (v: number) => { setCustom(null); setMarks(v); touch(); };
  const have = (g: string) => byTopic[g]
    ? (info?.[g]?.topics || []).filter((x) => topics[g]?.includes(x.t)).reduce((a, x) => a + x.n, 0)
    : info?.[g]?.total || 0;
  const noTopic = chosen.find((s) => byTopic[s.g] && !topics[s.g]?.length);
  const short = info ? chosen.map((s, i) => ({ s, need: marksOf(i), has: have(s.g) })).filter((x) => x.need > x.has) : [];
  const problem = !info ? (failed ? "প্রশ্নের তথ্য লোড হয়নি।" : "লোড হচ্ছে...") : !chosen.length ? "অন্তত একটি বিষয় বেছে নিন।"
    : noTopic ? `${noTopic.name}: অন্তত একটি টপিক বেছে নিন।`
    : chosen.some((_, i) => marksOf(i) < 1) ? "প্রতিটি বিষয়ে অন্তত ১ নম্বর দিন।"
    : total > 100 ? "মোট নম্বর ১০০-এর বেশি হবে না।"
    : short.length ? short.map((x) => `${x.s.name}: দরকার ${bn(x.need)}টি, আছে ${bn(x.has)}টি`).join("; ") + "। মোট নম্বর কমান বা নির্বাচন বদলান।"
    : "";
  const time = premium && minutes ? Number(minutes) : total;

  async function go() {
    if (problem || busy) return;
    setBusy(true); setErr("");
    try {
      const d = await rpc<any>("start_model_test_v3", {
        p_config: chosen.map((s, i) => ({ g: s.g, topics: byTopic[s.g] ? topics[s.g] : null, n: marksOf(i) })),
        p_total: total, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null,
        ...(premium ? { _min: minutes } : {}),
      });
      onStart(d, form);
    } catch (e) {
      if ((e as Error)?.message === "not_enough") { await load(); setErr("পর্যাপ্ত প্রশ্ন নেই। মোট নম্বর কমান বা নির্বাচন বদলান।"); }
      // সার্ভারে নতুন ফাংশন না থাকলে "forbidden" আসে
      else if ((e as Error)?.message === "forbidden") setErr("পরীক্ষা শুরু করা যাচ্ছে না: ডাটাবেজ আপডেট (model_test_v5.sql) বাকি আছে।");
      else setErr(errText(e));
    } finally { setBusy(false); }
  }

  async function share() {
    const t = chosen.filter((s) => byTopic[s.g]).map((s) => `${SLUG[s.g]}:${topics[s.g].map((x) => code(s.g, x)).join(".")}`).join("_");
    const url = examUrl(`mt=${chosen.map((s, i) => `${SLUG[s.g]}${custom ? marksOf(i) : ""}`).join("-")}${custom ? "" : `&n=${marks}`}${t ? `&t=${t}` : ""}`);
    try {
      if (navigator.share) await navigator.share({ title: "BDNursingJobs মডেল টেস্ট", url });
      else { await navigator.clipboard.writeText(url); setShared("লিংক কপি হয়েছে"); }
    } catch {}
  }

  const LOOK: Record<string, [ReactNode, string, string]> = {
    "বাংলা": [<Icon n="book" s={26} />, "#E3F0FF", "#0B73D9"], "ইংরেজি": ["Aa", "#FFE0F0", "#8A0059"],
    "সাধারণ জ্ঞান": [<Icon n="bulb" s={26} />, "#FFF1D2", "#E09200"],
    "নার্সিং টেকনিক্যাল": [<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M5 3v6a5 5 0 0010 0V3M10 14v2a5 5 0 0010 0v-2" /><circle cx="20" cy="11.500" r="2.500" /></svg>, "#E3F2FF", "#0784D6"],
  };
  const icon = (g: string) => <i aria-hidden="true" style={{ background: LOOK[g][1], color: LOOK[g][2] }}>{LOOK[g][0]}</i>;

  return (
    <div className="mt">
      <style>{CSS}</style>
      <div className="mt-hero">
        <i aria-hidden="true">🎯</i>
        <div><h2>মডেল টেস্ট</h2><p>পরীক্ষা দিন, প্রস্তুতি যাচাই করুন!</p></div>
        <strong>আজকের চর্চা,<br />আগামীর সাফল্য</strong>
      </div>

      <h3 className="mt-title">পরীক্ষার বিষয় নির্বাচন করুন<small>কোন কোন বিষয়ে পরীক্ষা দিতে চান? এক বা একাধিক বিষয় নির্বাচন করুন।</small></h3>
      {usable.length > 1 && <button type="button" className="mt-all" onClick={() => { setPicked(allOn ? [] : usable); touch(); }}>{allOn ? "সব বাতিল করুন" : "✓ সব বিষয় নির্বাচন"}</button>}
      <div className="mt-grid">
        {SUBJECTS.map((s) => {
          const on = picked.includes(s.g) && !none(s.g);
          return <button type="button" key={s.g} className="mt-card" aria-pressed={on} disabled={none(s.g)} onClick={() => toggle(s.g)}>
            {icon(s.g)}
            <span><b>{s.name}</b><small>{none(s.g) ? "শীঘ্রই আসছে" : s.note}</small></span>
          </button>;
        })}
      </div>

      {chosen.map((s, i) => <div className="mt-box" key={s.g}>
        <div className="mt-head">{icon(s.g)}<b>{s.name}</b>
          <span className="mt-step">
            <button type="button" aria-label={`${s.name} নম্বর কমান`} onClick={() => setOne(s.g, marksOf(i) - 1)}>−</button>
            <input inputMode="numeric" aria-label={`${s.name} নম্বর`} value={marksOf(i) ? bn(marksOf(i)) : ""} placeholder="০" onFocus={(e) => e.target.select()} onChange={(e) => setOne(s.g, num(e.target.value))} />
            <button type="button" aria-label={`${s.name} নম্বর বাড়ান`} onClick={() => setOne(s.g, marksOf(i) + 1)}>+</button>
            <small>নম্বর</small>
          </span></div>
        <div className="mt-mode" role="group" aria-label={`${s.name} পরীক্ষার ধরন`}>
          {[false, true].map((v) => <button type="button" key={String(v)} aria-pressed={!!byTopic[s.g] === v} onClick={() => { setByTopic((p) => ({ ...p, [s.g]: v })); touch(); }}>{v ? "টপিকভিত্তিক পরীক্ষা" : "সম্পূর্ণ বিষয়"}</button>)}
        </div>
        {byTopic[s.g] && <div className="mt-topics">
          {(info?.[s.g]?.topics || []).map((x) => <button type="button" key={x.t} disabled={!x.n} aria-pressed={!!topics[s.g]?.includes(x.t)} onClick={() => toggleTopic(s.g, x.t)}>{x.t} <small>{bn(x.n)}</small></button>)}
          {!info ? <small>{failed ? "টপিক লোড হয়নি। নিচের “আবার চেষ্টা” চাপুন।" : "টপিক লোড হচ্ছে..."}</small> : !info[s.g]?.topics.length && <small>এই বিষয়ে এখনো কোনো টপিক নেই।</small>}
        </div>}
      </div>)}

      {chosen.length > 0 && <div className="mt-box mt-set">
        <div className="mt-row"><b>মোট নম্বর</b>
          <input inputMode="numeric" aria-label="মোট নম্বর লিখুন" value={total ? bn(total) : ""} onFocus={(e) => e.target.select()} onChange={(e) => setAll(num(e.target.value))} />
        </div>
        <div className="mt-topics">{[20, 30, 50, 60, 80, 100].map((n) => <button type="button" key={n} aria-pressed={total === n} onClick={() => setAll(n)}>{bn(n)}</button>)}</div>
        <small>মোট নম্বর দিলে সমান ভাগ হয়; উপরে বিষয়ভিত্তিক নম্বরও বদলাতে পারেন।</small>
        <div className="mt-row"><b>সময়</b>
          {premium ? <select aria-label="পরীক্ষার সময়" value={minutes} onChange={(e) => setMinutes(e.target.value)}>
            <option value="">স্বাভাবিক ({bn(total)} মিনিট)</option>
            {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{bn(m)} মিনিট</option>)}
          </select> : <span>{bn(total)} মিনিট</span>}
        </div>
        {!premium && <small>নিজের মতো সময় ঠিক করা প্রিমিয়াম সুবিধা।</small>}
      </div>}

      <div className="mt-sum">
        <div><Icon n="clock" /><span>মোট প্রশ্ন<b>{bn(chosen.length ? total : 0)}টি</b></span></div>
        <div><Icon n="clock" /><span>সময়<b>{bn(chosen.length ? time : 0)} মিনিট</b></span></div>
      </div>
      <p className="mt-neg">{neg > 0 ? `* প্রতি ভুল উত্তরে ${neg === 0.5 ? "০.৫০" : bn(neg)} নম্বর কাটা *` : "নেগেটিভ মার্ক নেই"}</p>

      {chosen.length > 0 && <div className="mt-box mt-review">
        <b>পরীক্ষার সারাংশ</b>
        {chosen.map((s, i) => <div key={s.g}>
          <div className="mt-row"><span><b>{s.name}</b> · {byTopic[s.g] ? "টপিকভিত্তিক" : "সম্পূর্ণ বিষয়"}</span><span>{bn(marksOf(i))} নম্বর</span></div>
          {byTopic[s.g] && <small>{topics[s.g]?.join(" • ") || "কোনো টপিক বাছা হয়নি"}</small>}
        </div>)}
        <div className="mt-row"><b>মোট {bn(total)} নম্বর · {bn(total)}টি প্রশ্ন · {bn(time)} মিনিট</b></div>
      </div>}

      {(err || (problem && !(info && !chosen.length))) && <p role="alert" className="mt-msg">{err || problem}{!info && failed && <button type="button" onClick={load}>আবার চেষ্টা</button>}</p>}
      <StartBox form={form} setForm={setForm} onGo={go} onShare={problem ? undefined : share} shared={shared} disabled={!!problem} busy={busy} />
    </div>
  );
}

const CSS = `
.pagehead+section.wrap{margin-top:12px!important}.pagehead{display:none}
.mt{max-width:560px;margin:0 auto 90px;color:#4A0029}
.mt button,.mt input{font:inherit;color:inherit}.mt button{cursor:pointer}
.mt button:focus-visible,.mt input:focus-visible{outline:3px solid #EF7FB8;outline-offset:2px}
.mt i{font-style:normal}.mt svg{fill:currentColor}.mt svg[fill="none"]{fill:none}
.mt-hero{display:flex;align-items:center;gap:10px;padding:18px 14px;border-radius:20px;background:linear-gradient(105deg,#7A0050,#B5096F);color:#fff;box-shadow:0 8px 20px -8px #7a005080}
.mt-hero>i{font-size:40px}.mt-hero>div{flex:1;min-width:0;border-left:1px solid #fff8;padding-left:10px}
.mt-hero h2{margin:0;font-size:24px;color:#FFE35C}.mt-hero p{margin:0;font-size:14px;font-weight:600}
.mt-hero>strong{border-left:1px solid #fff8;padding-left:10px;font-size:14px;color:#FFE35C}
.mt-title{margin:14px 0 12px;padding:10px;border-radius:22px;background:linear-gradient(100deg,#E0087F,#B5096F);color:#fff;text-align:center;font-size:19px}
.mt-title small{display:block;font-size:13px;font-weight:500}.mt-title:not(:has(small)){font-size:16px}
.mt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mt-card{border:1.5px solid #F29BD0;border-radius:18px;background:linear-gradient(180deg,#fff,#FFF2F9);box-shadow:0 6px 16px -8px #b0006d55}
.mt-card{display:flex;align-items:center;gap:9px;padding:12px 10px;min-height:92px;text-align:left}
.mt-card>i,.mt-head>i{width:46px;height:46px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:21px;font-weight:700}
.mt-card span{flex:1;min-width:0;line-height:1.35;overflow-wrap:anywhere}
.mt-card b{display:block;font-size:17px}.mt-card small{display:block;font-size:12.5px;font-weight:500}
.mt-card[aria-pressed="true"]{border-color:#B5096F;background:#FCE0F0;box-shadow:0 0 0 2px #B5096F}
.mt .mt-card:disabled{opacity:.65;cursor:not-allowed}
.mt-sum{display:grid;grid-template-columns:1fr 1fr;margin-top:12px;padding:13px 4px;border-radius:22px;background:linear-gradient(100deg,#7A0050,#B5096F);color:#fff}
.mt-sum>div{display:flex;align-items:center;justify-content:center;gap:7px}.mt-sum>div+div{border-left:1px solid #fff8}
.mt-sum span{display:flex;flex-wrap:wrap;gap:5px;align-items:baseline;font-weight:600}.mt-sum b{font-size:17px}
.mt-neg{margin:10px 0;padding:8px;border:1px solid #F29BD0;border-radius:99px;background:#FCDDF0;text-align:center;color:#A00064;font-weight:700}
.mt-msg{margin:0 0 8px;text-align:center;color:#A32020}.mt-msg button{border:0;background:none;text-decoration:underline}
.mt .sb-go{width:100%;border:0;border-radius:99px;padding:16px;font-size:20px;background:linear-gradient(100deg,#8A0059,#E0087F);color:#fff;box-shadow:0 10px 20px -8px #b0006d99}
.mt .sb-go:disabled{background:#A9789A;box-shadow:none;cursor:not-allowed}
/* প্রোফাইল পাতার রঙ: সাদা কার্ড, হালকা বর্ডার, একই হেডার গ্রেডিয়েন্ট */
.mt-hero,.mt-title,.mt-sum{background:linear-gradient(100deg,#7a0050,#b5096f);box-shadow:0 4px 14px #b0006d14}
.mt-card{background:#fff;border:1.5px solid #f0bfe3;box-shadow:0 4px 14px #b0006d12}
.mt-card[aria-pressed="true"]{background:#fdeaf6;border-color:#b0006d;box-shadow:none}
.mt-neg{background:#fdeaf6;border-color:#f0bfe3;color:#8a0055}
.mt .sbx{background:none;border:0;box-shadow:none;padding:0}
.mt .sb-go{background:linear-gradient(90deg,#b0006d,#7a004c);box-shadow:0 4px 14px #b0006d26}
.mt .sb-go:disabled{background:#b0006d;opacity:.5;box-shadow:none}
/* পাতলা ও হালকা সংস্করণ */
.mt-title{margin:10px 0 8px;border-radius:16px;font-size:17px;padding:9px 12px}.mt-title small{font-size:12.5px}
.mt-grid{gap:8px}
.mt-card{border-width:1px;border-radius:14px;min-height:72px;padding:9px;box-shadow:0 2px 8px #b0006d0d}
.mt-card>i{width:40px;height:40px;font-size:18px}.mt-card b{font-size:15.5px}
.mt-card[aria-pressed="true"]{border-width:1px;box-shadow:0 0 0 1px #b0006d}
.mt-all{display:block;margin:0 0 8px auto;border:1px solid #f0bfe3;border-radius:99px;background:#fff;padding:3px 12px;font-size:13px!important;font-weight:700}
.mt-box{display:grid;gap:7px;margin-top:8px;padding:10px;border:1px solid #f0bfe3;border-radius:14px;background:#fff;box-shadow:0 2px 8px #b0006d0d}
.mt-box small{font-size:12px;color:#74516a}
.mt-head,.mt-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.mt-head>i{width:30px;height:30px;font-size:14px}.mt-head>i svg{width:18px;height:18px}.mt-head>b{flex:1}
.mt-head em{font-style:normal;font-size:12.5px;font-weight:700;background:#fdeaf6;border-radius:99px;padding:2px 10px}
.mt-mode{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.mt-mode button,.mt-topics button{border:1px solid #f0bfe3;background:#fff;border-radius:10px;padding:6px 10px;font-size:13px!important;font-weight:600}
.mt-topics{display:flex;flex-wrap:wrap;gap:6px}.mt-topics button{border-radius:99px;text-align:left}
.mt .mt-mode button[aria-pressed="true"],.mt .mt-topics button[aria-pressed="true"]{background:#b0006d;border-color:#b0006d;color:#fff}
.mt .mt-topics button[aria-pressed="true"] small{color:#fff}
.mt-topics button:disabled{opacity:.45;cursor:not-allowed}
.mt-box input,.mt-box select{width:80px;border:1px solid #f0bfe3;border-radius:10px;background:#fff;text-align:center;padding:4px;font-size:16px}
.mt-box select{width:auto}
.mt-review>div{border-top:1px solid #f7dcef;padding-top:6px;font-size:13.5px}
.mt-sum{margin-top:8px;padding:9px 4px;border-radius:14px}
.mt-neg{margin:8px 0;padding:6px;font-size:13.5px}
.mt .sb-go{padding:12px;font-size:18px}
.mt-step{display:flex;align-items:center;gap:4px}
.mt-step button{width:28px;height:28px;border:1px solid #f0bfe3;border-radius:8px;background:#fdeaf6;font-size:17px!important;line-height:1;padding:0}
.mt-box .mt-step input{width:40px;height:28px;padding:0;font-size:15px;font-weight:700}
.mt-set{gap:4px;padding:7px 10px;font-size:14px}.mt-set small{font-size:11px}
.mt-box.mt-set input,.mt-box.mt-set select{height:28px;padding:0 6px;font-size:14px;border-radius:8px}
.mt-box.mt-set input{width:60px}
.mt-set .mt-topics{gap:5px;flex-wrap:nowrap}.mt .mt-set .mt-topics button{flex:1;min-width:0;height:26px;padding:0;text-align:center;font-size:12.5px!important}
@media (max-width:380px){.mt-hero>strong{display:none}.mt-card{flex-direction:column;text-align:center}}
`;
