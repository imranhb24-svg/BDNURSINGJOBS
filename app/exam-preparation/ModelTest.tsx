"use client";
import StartBox from "./StartBox";
import { SLUG, groupOf, examUrl } from "./links";
import { useEffect, useState, type ReactNode } from "react";
import Icon from "../account/Icon";
import { rpc, errText, bn } from "../lib/mcq";

const SUBJECTS = [
  { g: "বাংলা", name: "বাংলা", note: "ব্যাকরণ ও সাহিত্য", mark: "অ", c: "#A4006B" },
  { g: "ইংরেজি", name: "English", note: "Grammar ও Literature", mark: "A", c: "#D6338F" },
  { g: "সাধারণ জ্ঞান", name: "সাধারণ জ্ঞান", note: "বাংলাদেশ ও আন্তর্জাতিক", mark: "জ", c: "#6A1B5E" },
  { g: "নার্সিং টেকনিক্যাল", name: "Nursing Technical", note: "নার্সিংয়ের মূল বিষয়সমূহ", mark: "✚", c: "#EF7FB8" },
];
export default function ModelTest({ onStart }: { onStart: (d: any, form: { name: string; mobile: string; email: string }) => void }) {
  const [avail, setAvail] = useState<Record<string, number> | null>(null);
  const [neg, setNeg] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [per, setPer] = useState<Record<string, number>>({});
  const [form, setForm] = useState({ name: "", mobile: "", email: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [shared, setShared] = useState("");

  function load() {
    setErr("");
    rpc<Record<string, number>>("model_test_availability", {}).then((d) => setAvail(d || {})).catch(() => setErr("প্রশ্নের তথ্য লোড হয়নি।"));
  }
  useEffect(() => {
    load();
    rpc<number>("mcq_bank_negative", {}).then((n) => setNeg(Number(n) || 0)).catch(() => {});
    try { const p = JSON.parse(localStorage.getItem("bnj_mcq_profile") || "null"); if (p) setForm((f) => ({ ...f, ...p })); } catch {}
    // শেয়ার করা লিংক
    const q = new URLSearchParams(window.location.search);
    const short = (q.get("mt") || "").split("-").map((x) => x.match(/^([a-z]+)(\d+)$/)).filter(Boolean) as RegExpMatchArray[];
    // পুরনো লিংকও (g, c) কাজ করবে
    const g = short.length ? short.map((x) => groupOf(x[1]) || "") : (q.get("g") || "").split(",");
    const c = short.length ? short.map((x) => Number(x[2])) : (q.get("c") || "").split(",").map(Number);
    const ok = g.map((x, i) => [x, c[i]] as const).filter(([x, n]) => SUBJECTS.some((s) => s.g === x) && Number.isInteger(n) && n > 0 && n <= 100);
    if (ok.length) { setPicked(ok.map(([x]) => x)); setPer(Object.fromEntries(ok)); }
  }, []);

  const toggle = (g: string) => {
    const on = picked.includes(g);
    setPicked(SUBJECTS.map((s) => s.g).filter((x) => (x === g ? !on : picked.includes(x))));
    setPer((p) => ({ ...p, [g]: on ? 0 : Math.min(10, avail?.[g] ?? 10) })); setErr(""); setShared("");
  };
  const set = (g: string, n: number) => { setPer((p) => ({ ...p, [g]: Math.max(0, Math.min(100, Math.floor(n) || 0)) })); setErr(""); setShared(""); };

  const none = (g: string) => !!avail && !avail[g];
  const chosen = SUBJECTS.filter((s) => picked.includes(s.g) && !none(s.g));
  const sum = chosen.reduce((n, s) => n + (per[s.g] || 0), 0);
  const short = avail ? chosen.filter((s) => (per[s.g] || 0) > (avail[s.g] || 0)) : [];
  const problem = !avail ? "লোড হচ্ছে..." : !chosen.length ? "অন্তত একটি বিষয় বেছে নিন।"
    : chosen.some((s) => !per[s.g]) ? "নির্বাচিত প্রতিটি বিষয়ে অন্তত ১টি প্রশ্ন দিন।"
    : short.length ? short.map((s) => `${s.name}-এ আছে ${bn(avail[s.g] || 0)}টি প্রশ্ন`).join(", ") + "। সংখ্যা কমান।"
    : sum > 100 ? "মোট সর্বোচ্চ ১০০টি প্রশ্ন নেওয়া যাবে।" : "";
  const parts = () => Object.fromEntries(chosen.map((s) => [s.g, per[s.g]]));

  async function go() {
    if (problem || busy) return;
    setBusy(true); setErr("");
    try {
      const d = await rpc<any>("start_model_test_v2", { p_parts: parts(), p_name: form.name, p_mobile: form.mobile, p_email: form.email || null });
      onStart(d, form);
    } catch (e) {
      setErr((e as Error)?.message === "not_enough" ? "পর্যাপ্ত প্রশ্ন নেই। সংখ্যা কমান।" : errText(e));
    } finally { setBusy(false); }
  }

  async function share() {
    const url = examUrl(`mt=${chosen.map((s) => `${SLUG[s.g]}${per[s.g]}`).join("-")}`);
    try {
      if (navigator.share) await navigator.share({ title: "BDNursingJobs মডেল টেস্ট", url });
      else { await navigator.clipboard.writeText(url); setShared("লিংক কপি হয়েছে"); }
    } catch {}
  }

  const total = avail ? Object.values(avail).reduce((a, b) => a + b, 0) : null;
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

      <h3 className="mt-title">পরীক্ষার বিষয় নির্বাচন করুন<small>অন্তত একটি বিষয় বেছে নিন</small></h3>
      <div className="mt-grid">
        {SUBJECTS.map((s) => {
          const on = picked.includes(s.g) && !none(s.g);
          return <button type="button" key={s.g} className="mt-card" aria-pressed={on} disabled={none(s.g)} onClick={() => toggle(s.g)}>
            {icon(s.g)}
            <span><b>{s.name}</b><small>{none(s.g) ? "শীঘ্রই আসছে" : s.note}</small></span>
          </button>;
        })}
      </div>

      {chosen.length > 0 && <h3 className="mt-title mt-gap">প্রশ্ন সংখ্যা নির্ধারণ করুন</h3>}
      {chosen.map((s) => <div className="mt-count" key={s.g}>
        {icon(s.g)}
        <span><b>{s.name}</b><small>কতটি প্রশ্ন নিতে চান?</small></span>
        <button type="button" aria-label={`${s.name} প্রশ্ন কমান`} onClick={() => set(s.g, Math.max(1, (per[s.g] || 0) - 5))}>−</button>
        <input inputMode="numeric" aria-label={`${s.name} প্রশ্নসংখ্যা লিখুন`} value={per[s.g] ? bn(per[s.g]) : ""} placeholder="০" onFocus={(e) => e.target.select()} onChange={(e) => set(s.g, Number(e.target.value.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/\D/g, "")))} />
        <button type="button" className="plus" aria-label={`${s.name} প্রশ্ন বাড়ান`} onClick={() => set(s.g, (per[s.g] || 0) + 5)}>+</button>
      </div>)}

      <div className="mt-sum">
        <div><Icon n="clock" /><span>মোট প্রশ্ন<b>{bn(sum)}টি</b></span></div>
        <div><Icon n="clock" /><span>সময়<b>{bn(sum)} মিনিট</b></span></div>
      </div>
      <p className="mt-neg">{neg > 0 ? `* প্রতি ভুল উত্তরে ${neg === 0.5 ? "০.৫০" : bn(neg)} নম্বর কাটা *` : "নেগেটিভ মার্ক নেই"}</p>

      {(err || (problem && !(avail && !chosen.length))) && <p role="alert" className="mt-msg">{err || problem}{!avail && err && <button type="button" onClick={load}>আবার চেষ্টা</button>}</p>}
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
.mt-card,.mt-count{border:1.5px solid #F29BD0;border-radius:18px;background:linear-gradient(180deg,#fff,#FFF2F9);box-shadow:0 6px 16px -8px #b0006d55}
.mt-card{display:flex;align-items:center;gap:9px;padding:12px 10px;min-height:92px;text-align:left}
.mt-card>i,.mt-count>i{width:46px;height:46px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:21px;font-weight:700}
.mt-card span,.mt-count span{flex:1;min-width:0;line-height:1.35;overflow-wrap:anywhere}
.mt-card b,.mt-count b{display:block;font-size:17px}.mt-card small,.mt-count small{display:block;font-size:12.5px;font-weight:500}
.mt-card[aria-pressed="true"]{border-color:#B5096F;background:#FCE0F0;box-shadow:0 0 0 2px #B5096F}
.mt .mt-card:disabled{opacity:.65;cursor:not-allowed}
.mt-count{display:flex;align-items:center;gap:7px;padding:9px;margin-bottom:8px}
.mt-count button{width:44px;height:44px;flex:none;border:0;border-radius:12px;background:#FCDDF0;color:#8A0059;font-size:24px}
.mt .mt-count button.plus{background:#B5096F;color:#fff}
.mt-count input{width:48px;border:0;background:none;text-align:center;font-size:22px;font-weight:700}
.mt-sum{display:grid;grid-template-columns:1fr 1fr;margin-top:12px;padding:13px 4px;border-radius:22px;background:linear-gradient(100deg,#7A0050,#B5096F);color:#fff}
.mt-sum>div{display:flex;align-items:center;justify-content:center;gap:7px}.mt-sum>div+div{border-left:1px solid #fff8}
.mt-sum span{display:flex;flex-wrap:wrap;gap:5px;align-items:baseline;font-weight:600}.mt-sum b{font-size:17px}
.mt-neg{margin:10px 0;padding:8px;border:1px solid #F29BD0;border-radius:99px;background:#FCDDF0;text-align:center;color:#A00064;font-weight:700}
.mt-msg{margin:0 0 8px;text-align:center;color:#A32020}.mt-msg button{border:0;background:none;text-decoration:underline}
.mt .sb-go{width:100%;border:0;border-radius:99px;padding:16px;font-size:20px;background:linear-gradient(100deg,#8A0059,#E0087F);color:#fff;box-shadow:0 10px 20px -8px #b0006d99}
.mt .sb-go:disabled{background:#A9789A;box-shadow:none;cursor:not-allowed}
/* প্রোফাইল পাতার রঙ: সাদা কার্ড, হালকা বর্ডার, একই হেডার গ্রেডিয়েন্ট */
.mt-hero,.mt-title,.mt-sum{background:linear-gradient(100deg,#7a0050,#b5096f);box-shadow:0 4px 14px #b0006d14}
.mt-card,.mt-count{background:#fff;border:1.5px solid #f0bfe3;box-shadow:0 4px 14px #b0006d12}
.mt-card[aria-pressed="true"]{background:#fdeaf6;border-color:#b0006d;box-shadow:none}
.mt-neg{background:#fdeaf6;border-color:#f0bfe3;color:#8a0055}
.mt .sbx{background:none;border:0;box-shadow:none;padding:0}
.mt .sb-go{background:linear-gradient(90deg,#b0006d,#7a004c);box-shadow:0 4px 14px #b0006d26}
.mt .sb-go:disabled{background:#b0006d;opacity:.5;box-shadow:none}
@media (max-width:380px){.mt-hero>strong{display:none}.mt-card{flex-direction:column;text-align:center}}
`;
