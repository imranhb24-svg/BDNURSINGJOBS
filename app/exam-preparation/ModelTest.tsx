"use client";
import StartBox from "./StartBox";
import { SLUG, groupOf, examUrl } from "./links";
import { useEffect, useState } from "react";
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
  const LOOK: Record<string, [string, string]> = { "বাংলা": ["📖", "#E9D9FF"], "ইংরেজি": ["Aa", "#CDF2D5"], "সাধারণ জ্ঞান": ["💡", "#FFDDB8"], "নার্সিং টেকনিক্যাল": ["🩺", "#CFE6FF"] };

  return (
    <div className="mt">
      <style>{CSS}</style>
      <div className="mt-hero">
        <i aria-hidden="true">🎯</i>
        <div><h2>মডেল টেস্ট</h2><p>পরীক্ষা দিন, প্রস্তুতি যাচাই করুন!</p></div>
        <strong>আজকের চর্চা,<br />আগামীর সাফল্য</strong>
      </div>

      <h3 className="mt-title">📖 বিষয় নির্বাচন করুন<small>অন্তত একটি বিষয় বেছে নিন</small></h3>
      <div className="mt-grid">
        {SUBJECTS.map((s) => {
          const on = picked.includes(s.g) && !none(s.g);
          return <button type="button" key={s.g} className="mt-card" aria-pressed={on} disabled={none(s.g)} onClick={() => toggle(s.g)}>
            <i aria-hidden="true" style={{ background: LOOK[s.g][1] }}>{LOOK[s.g][0]}</i>
            <span><b>{s.name}</b><small>{none(s.g) ? "শীঘ্রই আসছে" : s.note}</small></span>
            <em aria-hidden="true">{on ? "✓" : ""}</em>
          </button>;
        })}
      </div>

      {chosen.length > 0 && <h3 className="mt-title mt-gap">🧮 প্রশ্ন সংখ্যা নির্ধারণ করুন</h3>}
      {chosen.map((s) => <div className="mt-count" key={s.g}>
        <i aria-hidden="true" style={{ background: LOOK[s.g][1] }}>{LOOK[s.g][0]}</i>
        <span><b>{s.name}</b><small>কতটি প্রশ্ন নিতে চান?</small></span>
        <button type="button" aria-label={`${s.name} প্রশ্ন কমান`} onClick={() => set(s.g, Math.max(1, (per[s.g] || 0) - 5))}>−</button>
        <input inputMode="numeric" aria-label={`${s.name} প্রশ্নসংখ্যা লিখুন`} value={per[s.g] ? bn(per[s.g]) : ""} placeholder="০" onFocus={(e) => e.target.select()} onChange={(e) => set(s.g, Number(e.target.value.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/\D/g, "")))} />
        <button type="button" className="plus" aria-label={`${s.name} প্রশ্ন বাড়ান`} onClick={() => set(s.g, (per[s.g] || 0) + 5)}>+</button>
      </div>)}

      <div className="mt-sum">
        <div>🕒<span>মোট প্রশ্ন<b>{bn(sum)}টি</b></span></div>
        <div>⏱️<span>সময়<b>{bn(sum)} মিনিট</b></span></div>
      </div>
      <p className="mt-neg">{neg > 0 ? `* প্রতি ভুল উত্তরে ${neg === 0.5 ? "০.৫০" : bn(neg)} নম্বর কাটা *` : "নেগেটিভ মার্ক নেই"}</p>

      {(err || problem) && <p role="alert" className="mt-msg">{err || problem}{!avail && err && <button type="button" onClick={load}>আবার চেষ্টা</button>}</p>}
      <StartBox form={form} setForm={setForm} onGo={go} onShare={problem ? undefined : share} shared={shared} disabled={!!problem} busy={busy} />
    </div>
  );
}

const CSS = `
.pagehead+section.wrap{margin-top:12px!important}
.pagehead{display:none}
.mt{max-width:520px;margin:0 auto 90px;color:#24101C}
.mt button,.mt input{font:inherit;color:inherit}
.mt button{cursor:pointer}
.mt button:focus-visible,.mt input:focus-visible{outline:3px solid #EF7FB8;outline-offset:2px}
.mt i,.mt em{font-style:normal}
.mt-hero{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:linear-gradient(115deg,#FCDDF0 75%,#F3B5DA);color:#4A002C}
.mt-hero>i{font-size:40px}
.mt-hero h2{margin:0;font-size:24px}
.mt-hero p{margin:2px 0 0;font-size:13px}
.mt-stats{display:grid;grid-template-columns:repeat(3,1fr);margin:10px 0 14px;background:#fff;border:1px solid #EAD6E5;border-radius:18px;padding:8px 0}
.mt-stats>div{display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;line-height:1.35}
.mt-stats>div+div{border-left:1px solid #D9B8CB}
.mt-stats i{width:30px;height:30px;flex:none;border-radius:50%;display:grid;place-items:center;background:#FBE7F2;color:#8A0059;font-weight:700}
.mt-stats b{display:block;font-size:17px}
.mt-title{display:inline-block;margin:0 0 8px;padding:7px 18px;border-radius:30px;background:#8A0059;color:#fff;font-size:16px}
.mt-gap{margin-top:14px}
.mt-soft{background:#FCDDF0;color:#8A0059;margin-top:6px}
.mt-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mt-card,.mt-count,.mt-field{box-sizing:border-box;min-height:64px;border:1px solid #EAD6E5;border-radius:16px;background:#fff}
.mt-card{display:flex;align-items:center;gap:6px;padding:7px;text-align:left}
.mt-card>i,.mt-count>i{width:36px;height:36px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:17px;font-weight:700}
.mt-card span,.mt-count span{flex:1;min-width:0;line-height:1.35}
.mt-card b,.mt-count b,.mt-field input{font-size:16px}
.mt-card b,.mt-count b{display:block}
.mt-card small,.mt-count small{display:block;font-size:11px;color:#6F5965}
.mt-card em{width:20px;height:20px;flex:none;border-radius:50%;border:2px solid #9C86A8;display:grid;place-items:center;font-size:13px}
.mt-card[aria-pressed="true"]{border:2px solid #A4006B;background:#FFF0F8}
.mt-card[aria-pressed="true"] em{background:#A4006B;border-color:#A4006B;color:#fff}
.mt .mt-card:disabled{opacity:.6;cursor:not-allowed}
.mt-count{display:flex;align-items:center;gap:7px;padding:7px 9px;margin-bottom:8px}
.mt-count button{width:40px;height:40px;flex:none;border:0;border-radius:12px;background:#FCDDF0;color:#8A0059;font-size:24px;font-weight:700}
.mt .mt-count button.plus{background:#8A0059;color:#fff}
.mt-count input{width:48px;border:0;background:none;text-align:center;font-size:22px;font-weight:700}
.mt-sum{display:grid;grid-template-columns:1fr 1fr;margin-top:10px;padding:12px 0;border-radius:18px;background:linear-gradient(115deg,#A4006B,#5B0036);color:#fff}
.mt-sum>div{display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px}
.mt-sum>div+div{border-left:1px solid #ffffff80}
.mt-sum b{display:block;font-size:20px}
.mt-neg{margin:6px 0;text-align:center;font-size:13px;color:#8A0059}
.mt-field{display:flex;align-items:center;gap:10px;padding:0 14px;margin-bottom:8px}
.mt-field input{flex:1;min-width:0;border:0;background:none;height:48px;font-weight:700}
.mt-field input::placeholder{font-weight:400;color:#6F5965}
.mt-field:focus-within{border-color:#A4006B}
.mt-msg{margin:0 0 8px;text-align:center;font-size:14px;color:#A32020}
.mt-msg button,.mt-share{border:0;background:none;text-decoration:underline}
.mt .mt-go{width:100%;border:3px solid #fff;border-radius:40px;padding:14px;background:linear-gradient(90deg,#A4006B,#6D0045);color:#fff;font-size:19px;font-weight:700;box-shadow:0 6px 18px #a4006b59}
.mt .mt-go:disabled{background:#CDB3C3;box-shadow:none;cursor:not-allowed}
.mt-share{display:block;margin:8px auto 0;font-size:13px;color:#8A0059!important}
/* প্রিমিয়াম ফিনিশ */
.mt-hero{position:relative;overflow:hidden;padding:18px 16px;border-radius:22px;color:#fff;background:linear-gradient(125deg,#3D0026,#7A0050 55%,#B5127A);border:1px solid #F6C66C;box-shadow:0 12px 28px -10px #5b003680}
.mt-hero::after{content:"";position:absolute;right:-40px;top:-60px;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle,#ffffff2e,#ffffff00 70%)}
.mt-hero h2{color:#FFE3A6}
.mt-stats,.mt-card,.mt-count,.mt-field{border:1px solid #F0E1EA;background:linear-gradient(180deg,#fff,#FFFAFD);box-shadow:0 1px 2px #3d00260d,0 8px 20px -10px #7a005038}
.mt-stats i{background:linear-gradient(145deg,#FFF3D6,#FBE7F2)}
.mt-title{background:linear-gradient(100deg,#4A002F,#9A0064);border:1px solid #F6C66C99;box-shadow:0 6px 14px -6px #5b003699}
.mt-soft{background:linear-gradient(100deg,#FDE4F3,#FFF1E0);color:#7A0050;box-shadow:none}
.mt-card,.mt-count button{transition:transform .15s,box-shadow .15s}
.mt-card:active,.mt .mt-count button:active,.mt .mt-go:active{transform:scale(.97)}
.mt-card[aria-pressed="true"]{border:2px solid #9A0064;background:linear-gradient(160deg,#fff,#FDE8F4);box-shadow:0 10px 22px -10px #9a006473}
.mt-card>i,.mt-count>i{box-shadow:inset 0 0 0 2px #fff,0 3px 8px #3d00261f}
.mt-count button{background:linear-gradient(180deg,#FDEAF6,#F9D5EA)}
.mt .mt-count button.plus{background:linear-gradient(160deg,#B5127A,#5B0036);box-shadow:0 6px 12px -5px #5b0036a6}
.mt-sum{background:linear-gradient(125deg,#3D0026,#7A0050 60%,#A4006B);border:1px solid #F6C66C;box-shadow:0 12px 26px -12px #3d0026b3}
.mt-sum b{color:#FFE3A6;font-size:22px}
.mt-field:focus-within{border-color:#A4006B;box-shadow:0 0 0 3px #a4006b26}
.mt .mt-go{border:1px solid #F6C66C;background:linear-gradient(100deg,#B5127A,#7A0050 55%,#46002C);box-shadow:0 0 0 4px #fff,0 14px 26px -8px #5b003699;letter-spacing:.3px}
.mt .mt-go:disabled{border-color:#CDB3C3;background:#CDB3C3;box-shadow:0 0 0 4px #fff}
.mt-share{margin-top:14px}
.mt .mt-hero{padding:7px 12px;gap:9px;border-radius:14px}
.mt .mt-hero>i{font-size:24px}
.mt .mt-hero h2{font-size:17px}
.mt .mt-hero p{margin:0;font-size:11px}
.mt .mt-sum{padding:5px 0;border-radius:12px}
.mt .mt-sum>div{font-size:12px;gap:5px}
.mt .mt-sum span{display:flex;align-items:baseline;gap:5px}
.mt .mt-sum b{font-size:15px}
@media (prefers-reduced-motion:reduce){.mt *{transition:none!important}}

.mt .mt-hero{background:linear-gradient(100deg,#5B0A3C,#A80A6E);border:2px solid #FFD27A;color:#fff;padding:18px 14px}
.mt .mt-hero h2{color:#FFE7A3;margin:0}.mt .mt-hero p{color:#fff;margin:0}
.mt .mt-hero>strong{margin-left:auto;border-left:1px solid #FFD27A;padding-left:12px;color:#FFE7A3;font-size:16px;line-height:1.5}
.mt .mt-title{display:block;text-align:center;background:linear-gradient(100deg,#5B0A3C,#A80A6E);color:#fff;border-radius:999px;padding:10px;margin:14px 0 12px}
.mt .mt-title small{display:block;font-size:14px;font-weight:400}
.mt .mt-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mt .mt-card{display:flex;flex-direction:row;align-items:center;gap:8px;text-align:left;background:#FCE4F1;border:1px solid #EFB0D6;border-radius:18px;padding:12px 10px;min-height:76px}
.mt .mt-card>i{background:#fff!important;border-radius:50%;width:36px;height:36px;flex:none;display:grid;place-items:center}
.mt .mt-card>span{flex:1;min-width:0;display:flex;flex-direction:column}
.mt .mt-card>em{position:static;width:20px;height:20px;flex:none;border-radius:50%;border:2px solid #9C6B87;background:transparent;display:grid;place-items:center}
.mt .mt-card[aria-pressed="true"]>em{background:#A80A6E;border-color:#A80A6E;color:#fff}
.mt .mt-card:disabled{opacity:.65}
.mt .mt-sum{display:flex;justify-content:space-around;background:linear-gradient(100deg,#5B0A3C,#A80A6E);color:#fff;border:0;border-radius:14px;padding:12px}
.mt .mt-sum div{display:flex;gap:6px;align-items:center;background:none;border:0;color:#fff}
.mt .mt-sum span{display:flex;flex-direction:row;gap:5px;color:#fff}.mt .mt-sum b{color:#fff}
.mt .mt-neg{text-align:center;color:#B0006D;background:none;border:0}
.mt .sb-go{width:100%;border:0;border-radius:999px;padding:15px;background:linear-gradient(100deg,#5B0A3C,#A80A6E);color:#fff;font-weight:700}
.mt .sb-go:disabled{background:#8C6880}
`;
