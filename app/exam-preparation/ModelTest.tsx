"use client";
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
    const g = (q.get("g") || "").split(","), c = (q.get("c") || "").split(",").map(Number);
    const ok = g.map((x, i) => [x, c[i]] as const).filter(([x, n]) => SUBJECTS.some((s) => s.g === x) && Number.isInteger(n) && n > 0 && n <= 200);
    if (ok.length) { setPicked(ok.map(([x]) => x)); setPer(Object.fromEntries(ok)); }
  }, []);

  const toggle = (g: string) => {
    const on = picked.includes(g);
    setPicked(SUBJECTS.map((s) => s.g).filter((x) => (x === g ? !on : picked.includes(x))));
    setPer((p) => ({ ...p, [g]: on ? 0 : Math.min(10, avail?.[g] ?? 10) })); setErr(""); setShared("");
  };
  const set = (g: string, n: number) => { setPer((p) => ({ ...p, [g]: Math.max(0, Math.min(200, Math.floor(n) || 0)) })); setErr(""); setShared(""); };

  const none = (g: string) => !!avail && !avail[g];
  const chosen = SUBJECTS.filter((s) => picked.includes(s.g) && !none(s.g));
  const sum = chosen.reduce((n, s) => n + (per[s.g] || 0), 0);
  const short = avail ? chosen.filter((s) => (per[s.g] || 0) > (avail[s.g] || 0)) : [];
  const problem = !avail ? "লোড হচ্ছে..." : !chosen.length ? "অন্তত একটি বিষয় বেছে নিন।"
    : chosen.some((s) => !per[s.g]) ? "নির্বাচিত প্রতিটি বিষয়ে অন্তত ১টি প্রশ্ন দিন।"
    : short.length ? short.map((s) => `${s.name}-এ আছে ${bn(avail[s.g] || 0)}টি প্রশ্ন`).join(", ") + "। সংখ্যা কমান।"
    : sum > 200 ? "মোট প্রশ্ন ২০০টির বেশি হবে না।" : "";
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
    const q = new URLSearchParams(window.location.search);
    q.delete("id"); q.set("tab", "exam");
    q.set("g", chosen.map((s) => s.g).join(","));
    q.set("c", chosen.map((s) => per[s.g]).join(","));
    const url = `${window.location.origin}${window.location.pathname}?${q}`;
    try {
      if (navigator.share) await navigator.share({ title: "BDNursingJobs মডেল টেস্ট", url });
      else { await navigator.clipboard.writeText(url); setShared("লিংক কপি হয়েছে"); }
    } catch {}
  }

  return (
    <div className="mt">
      <style>{CSS}</style>
      <header>
        <h2>বিষয় নির্বাচন করুন</h2>
        <p role="status">মোট <b>{bn(sum)}</b></p>
      </header>

      {SUBJECTS.map((s) => {
        const on = picked.includes(s.g) && !none(s.g);
        return <div key={s.g} className={on ? "mt-item on" : "mt-item"}>
          <div className="mt-line">
            <button type="button" aria-pressed={on} disabled={none(s.g)} onClick={() => toggle(s.g)}>
              <i aria-hidden="true">{on ? "✓" : ""}</i><span>{s.name}</span>{none(s.g) && <small>শীঘ্রই আসছে</small>}
            </button>
            {on && <input inputMode="numeric" aria-label={`${s.name} প্রশ্নসংখ্যা লিখুন`} value={per[s.g] ? bn(per[s.g]) : ""} placeholder="০" onFocus={(e) => e.target.select()} onChange={(e) => set(s.g, Number(e.target.value.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/\D/g, "")))} />}
          </div>
          {on && <div className="mt-nums">{[10, 20, 30, 50, 100].map((n) => <button type="button" key={n} aria-pressed={per[s.g] === n} onClick={() => set(s.g, n)}>{bn(n)}</button>)}</div>}
        </div>;
      })}

      <input className="mt-in" aria-label="নাম" placeholder="আপনার নাম" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="mt-in" aria-label="মোবাইল নম্বর" placeholder="মোবাইল নম্বর" inputMode="tel" autoComplete="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />

      <p className="mt-info">সময় {bn(sum)} মিনিট · {neg > 0 ? `প্রতি ভুলে −${neg === 0.5 ? "০.৫০" : bn(neg)}` : "নেগেটিভ মার্ক নেই"}</p>
      {(err || problem) && <p role="alert" className="mt-msg">{err || problem}{!avail && err && <button type="button" onClick={load}>আবার চেষ্টা</button>}</p>}
      <button type="button" className="mt-go" disabled={!!problem || busy} onClick={go}>{busy ? "প্রস্তুত হচ্ছে..." : "পরীক্ষা শুরু করুন"}</button>
      {!problem && <button type="button" className="mt-share" onClick={share}>{shared || "লিংক শেয়ার করুন"}</button>}
    </div>
  );
}

const CSS = `
.pagehead+section.wrap{margin-top:12px!important}
.pagehead{display:none}
.mt{max-width:520px;margin:0 auto 90px;padding:14px;background:#fff;border-radius:18px;color:#24101C}
.mt button,.mt input{font:inherit;color:inherit}
.mt button{cursor:pointer}
.mt button:focus-visible,.mt input:focus-visible{outline:3px solid #EF7FB8;outline-offset:2px}
.mt header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
.mt header h2{margin:0;font-size:18px}
.mt header p{margin:0;background:#FBE7F2;color:#8A0059;border-radius:20px;padding:3px 14px;white-space:nowrap}
.mt header b{font-size:20px}
.mt-item{border:1px solid #E6CCDB;border-radius:12px;margin-bottom:8px}
.mt-item.on{border-color:#A4006B;background:#FFF8FC}
.mt-line{display:flex;align-items:center;gap:8px;padding-right:8px}
.mt-line>button{flex:1;display:flex;align-items:center;gap:10px;min-height:46px;padding:0 12px;border:0;background:none;text-align:left;font-size:17px;font-weight:700}
.mt-line>button:disabled{cursor:not-allowed;color:#7C6673}
.mt-line small{margin-left:auto;font-size:12px;font-weight:400}
.mt-line i{width:20px;height:20px;flex:none;border-radius:6px;border:2px solid #B98AA5;display:grid;place-items:center;font-style:normal;font-size:14px}
.mt-item.on i{background:#A4006B;border-color:#A4006B;color:#fff}
.mt-line input{width:68px;height:34px;box-sizing:border-box;text-align:center;border:1px solid #A4006B;border-radius:8px;background:#fff;font-size:17px;font-weight:700}
.mt-nums{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:0 10px 10px}
.mt-nums button{border:1px solid #E6CCDB;background:#fff;border-radius:8px;padding:4px 0;font-size:15px}
.mt .mt-nums button[aria-pressed="true"]{background:#A4006B;border-color:#A4006B;color:#fff;font-weight:700}
.mt-in{display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:10px 12px;border:1px solid #D9B8CB;border-radius:10px;background:#fff;font-size:16px}
.mt-info{margin:10px 0 8px;text-align:center;font-size:14px;color:#4E2A40}
.mt-msg{margin:0 0 8px;text-align:center;font-size:14px;color:#A32020}
.mt-msg button,.mt-share{border:0;background:none;text-decoration:underline}
.mt .mt-go{width:100%;border:0;border-radius:12px;padding:12px;background:#A4006B;color:#fff;font-size:17px;font-weight:700}
.mt .mt-go:disabled{background:#E9DDE4;color:#6F5965;cursor:not-allowed}
.mt-share{display:block;margin:8px auto 0;font-size:13px;color:#8A0059!important}
`;
