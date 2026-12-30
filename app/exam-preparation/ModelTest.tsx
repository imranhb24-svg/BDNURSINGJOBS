"use client";
import { useEffect, useState } from "react";
import { rpc, errText, bn } from "../lib/mcq";

const SUBJECTS = [
  { g: "বাংলা", name: "বাংলা", note: "ব্যাকরণ ও সাহিত্য", mark: "অ", c: "#A4006B" },
  { g: "ইংরেজি", name: "English", note: "Grammar ও Literature", mark: "A", c: "#D6338F" },
  { g: "সাধারণ জ্ঞান", name: "সাধারণ জ্ঞান", note: "বাংলাদেশ ও আন্তর্জাতিক", mark: "জ", c: "#6A1B5E" },
  { g: "নার্সিং টেকনিক্যাল", name: "Nursing Technical", note: "নার্সিংয়ের মূল বিষয়সমূহ", mark: "✚", c: "#EF7FB8" },
];
const TOTALS = [20, 30, 50, 100];

// মোট প্রশ্ন নির্বাচিত বিষয়ে সমান ভাগ
function split(keys: string[], total: number) {
  return Object.fromEntries(keys.map((k, i) => [k, Math.floor(total / keys.length) + (i < total % keys.length ? 1 : 0)]));
}

export default function ModelTest({ onStart }: { onStart: (d: any, form: { name: string; mobile: string; email: string }) => void }) {
  const [avail, setAvail] = useState<Record<string, number> | null>(null);
  const [neg, setNeg] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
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
    if (ok.length) { setPicked(ok.map(([x]) => x)); setPer(Object.fromEntries(ok)); setTotal(ok.reduce((n, [, v]) => n + v, 0)); }
  }, []);

  const toggle = (g: string) => {
    const next = SUBJECTS.map((s) => s.g).filter((x) => (x === g ? !picked.includes(x) : picked.includes(x)));
    setPicked(next); setPer(split(next, total)); setErr("");
  };
  const choose = (n: number) => { setTotal(n); setPer(split(picked, n)); setErr(""); };
  const set = (g: string, n: number) => { setPer((p) => ({ ...p, [g]: Math.max(0, Math.min(200, Math.floor(n) || 0)) })); setErr(""); };

  const sum = picked.reduce((n, g) => n + (per[g] || 0), 0);
  const short = avail ? SUBJECTS.filter((s) => picked.includes(s.g) && (per[s.g] || 0) > (avail[s.g] || 0)) : [];
  const zero = picked.some((g) => !per[g]);
  const problem = !avail ? "লোড হচ্ছে..." : !picked.length ? "অন্তত একটি বিষয় বেছে নিন।" : !total ? "মোট প্রশ্ন বেছে নিন।"
    : sum > total ? `${bn(sum - total)}টি প্রশ্ন বেশি হয়েছে।` : sum < total ? `আরও ${bn(total - sum)}টি প্রশ্ন ভাগ করুন।`
    : zero ? "নির্বাচিত প্রতিটি বিষয়ে অন্তত ১টি প্রশ্ন দিন।" : short.length ? `${short.map((s) => s.name).join(", ")}-এ পর্যাপ্ত প্রশ্ন নেই।` : "";

  async function go() {
    if (problem) return;
    if (form.name.trim().length < 2) return setErr("আপনার নাম লিখুন।");
    if (!form.mobile.trim()) return setErr("মোবাইল নম্বর লিখুন।");
    setErr(""); setBusy(true);
    try {
      onStart(await rpc("start_model_test_v2", { p_parts: Object.fromEntries(picked.map((g) => [g, per[g]])), p_name: form.name, p_mobile: form.mobile, p_email: form.email || null }), form);
    } catch (e: any) {
      if (String(e?.message).includes("not_enough")) { setErr("কোনো একটি বিষয়ে পর্যাপ্ত প্রশ্ন নেই।"); load(); } else setErr(errText(e));
    }
    setBusy(false);
  }
  async function share() {
    const url = `${window.location.origin}/exam-preparation?${new URLSearchParams({ tab: "exam", g: picked.join(","), c: picked.map((g) => per[g]).join(",") })}`;
    try {
      if (navigator.share) await navigator.share({ title: "BDNursingJobs মডেল টেস্ট", url });
      else { await navigator.clipboard.writeText(url); setShared("লিংক কপি হয়েছে"); }
    } catch {}
  }

  return (
    <div className="mt">
      <style>{CSS}</style>
      <ol>
        <li className={picked.length ? "done" : ""}>
          <h2>বিষয় নির্বাচন করুন</h2>
          <p>এক বা একাধিক বিষয়ে চাপুন</p>
          {SUBJECTS.map((s) => {
            const on = picked.includes(s.g);
            return <button type="button" key={s.g} className="mt-sub" aria-pressed={on} onClick={() => toggle(s.g)} style={{ ["--c" as any]: s.c }}>
              <i aria-hidden="true">{s.mark}</i>
              <span><b>{s.name}</b><small>{s.note}{avail ? ` · ${bn(avail[s.g] || 0)}টি প্রশ্ন` : ""}</small></span>
              <em aria-hidden="true">{on ? "✓" : ""}</em>
            </button>;
          })}
        </li>
        <li className={total ? "done" : ""}>
          <h2>মোট কয়টি প্রশ্ন?</h2>
          <div className="mt-tot">{TOTALS.map((n) => <button type="button" key={n} aria-pressed={total === n} onClick={() => choose(n)}><b>{bn(n)}</b>প্রশ্ন</button>)}</div>
        </li>
        <li className={picked.length && total && sum === total && !zero && !short.length ? "done" : ""}>
          <h2>প্রশ্ন বণ্টন</h2>
          {!picked.length || !total ? <p>আগে বিষয় ও মোট প্রশ্ন বেছে নিন।</p> : <>
            <div className="mt-bar" aria-hidden="true">{SUBJECTS.filter((s) => picked.includes(s.g) && per[s.g]).map((s) => <span key={s.g} style={{ width: `${(per[s.g] / Math.max(total, sum)) * 100}%`, background: s.c }} />)}</div>
            {SUBJECTS.filter((s) => picked.includes(s.g)).map((s) => <div className="mt-row" key={s.g}>
              <span><i style={{ background: s.c }} />{s.name}{short.includes(s) && <small>আছে মাত্র {bn(avail![s.g] || 0)}টি</small>}</span>
              <div>
                <button type="button" aria-label={`${s.name} কমান`} onClick={() => set(s.g, (per[s.g] || 0) - 1)}>−</button>
                <input inputMode="numeric" aria-label={`${s.name} প্রশ্নসংখ্যা`} value={per[s.g] || 0} onChange={(e) => set(s.g, Number(e.target.value.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/\D/g, "")))} />
                <button type="button" aria-label={`${s.name} বাড়ান`} onClick={() => set(s.g, (per[s.g] || 0) + 1)}>+</button>
              </div>
            </div>)}
            <div className="mt-sum"><span>বণ্টন হয়েছে <b>{bn(sum)}/{bn(total)}</b></span><button type="button" onClick={() => setPer(split(picked, total))}>সমান ভাগ করুন</button></div>
          </>}
        </li>
        <li>
          <h2>আপনার তথ্য</h2>
          <input className="mt-in" placeholder="আপনার নাম" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="mt-in" placeholder="মোবাইল নম্বর" inputMode="tel" autoComplete="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
        </li>
      </ol>

      <section className="mt-slip" aria-label="পরীক্ষার সারসংক্ষেপ">
        <h3>পরীক্ষার সারসংক্ষেপ</h3>
        {SUBJECTS.filter((s) => picked.includes(s.g)).map((s) => <p key={s.g}><span>{s.name}</span><b>{bn(per[s.g] || 0)}টি</b></p>)}
        <div>
          <span><b>{bn(sum)}</b>মোট প্রশ্ন</span>
          <span><b>{bn(sum)}</b>মিনিট সময়</span>
          <span><b>{neg > 0 ? `−${bn(neg)}` : "নেই"}</b>নেগেটিভ মার্ক</span>
        </div>
        {(err || problem) && <p role="alert" className="mt-msg">{err || problem}{!avail && err && <button type="button" onClick={load}>আবার চেষ্টা</button>}</p>}
        <button type="button" className="mt-go" disabled={!!problem || busy} onClick={go}>{busy ? "প্রস্তুত হচ্ছে..." : "পরীক্ষা শুরু করুন →"}</button>
        {!problem && <button type="button" className="mt-share" onClick={share}>{shared || "এই বিন্যাসের লিংক শেয়ার করুন"}</button>}
      </section>
    </div>
  );
}

const CSS = `
.pagehead+section.wrap{margin-top:12px!important}
.pagehead{display:none}
.mt{max-width:620px;margin:0 auto;padding:18px 16px 90px;background:#fff;border-radius:22px;color:#2A0E20}
.mt ol{list-style:none;margin:0;padding:0;counter-reset:s}
.mt li{counter-increment:s;position:relative;padding:0 0 26px 40px}
.mt li:before{content:counter(s,bengali);position:absolute;left:0;top:0;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:2px solid #A4006B;color:#A4006B;font-weight:700}
.mt li.done:before{background:#A4006B;color:#fff}
.mt li:not(:last-child):after{content:"";position:absolute;left:13px;top:34px;bottom:6px;width:2px;background:#F1D5E5}
.mt h2{margin:0 0 4px;font-size:19px;line-height:28px}
.mt li>p{margin:0 0 8px;color:#78596C;font-size:14px}
.mt button{font:inherit;cursor:pointer;color:inherit}
.mt button:focus-visible,.mt input:focus-visible{outline:3px solid #EF7FB8;outline-offset:2px}
.mt-sub{display:flex;align-items:center;gap:12px;width:100%;padding:12px 0;text-align:left;background:none;border:0;border-bottom:1px solid #F3E3EC}
.mt-sub i{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:20px;background:#FBEAF4;color:var(--c)}
.mt-sub span{flex:1;min-width:0}.mt-sub b,.mt-sub small{display:block}.mt-sub small{color:#78596C;font-size:13px}
.mt-sub em{width:26px;height:26px;flex:none;border-radius:8px;border:2px solid #DDBCD0;display:grid;place-items:center;font-style:normal}
.mt-sub[aria-pressed="true"] i{background:var(--c);color:#fff}
.mt-sub[aria-pressed="true"] em{background:#A4006B;border-color:#A4006B;color:#fff}
.mt-tot{display:grid;grid-template-columns:repeat(4,1fr);margin-top:8px;background:#FBEAF4;border-radius:16px;padding:5px}
.mt-tot button{border:0;background:none;border-radius:12px;padding:8px 0;font-size:12px}
.mt-tot b{display:block;font-size:22px}
.mt .mt-tot button[aria-pressed="true"]{background:#A4006B;color:#fff}
.mt-bar{display:flex;height:14px;border-radius:9px;overflow:hidden;background:#F5E8F0;margin:10px 0}
.mt-bar span{transition:width .2s}
.mt-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0}
.mt-row>span i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px}
.mt-row small{display:block;color:#B3261E;font-size:12px}
.mt-row>div{display:flex;align-items:center;flex:none}
.mt-row div button{width:36px;height:36px;border-radius:50%;border:0;background:#FBEAF4;font-size:20px}
.mt-row input{width:52px;border:0;text-align:center;font:inherit;font-size:19px;font-weight:700;background:none;color:inherit}
.mt-sum{display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:14px}
.mt-sum button,.mt-share,.mt-msg button{border:0;background:none;color:#A4006B!important;text-decoration:underline}
.mt-in{width:100%;box-sizing:border-box;margin-top:8px;padding:12px 2px;border:0;border-bottom:2px solid #E9CFDE;font:inherit;background:none;color:inherit}
.mt-slip{background:#3D0028;color:#fff;border-radius:20px;padding:18px}
.mt-slip h3{margin:0 0 8px;font-size:17px}
.mt-slip>p{display:flex;justify-content:space-between;gap:8px;margin:0;padding:6px 0;border-bottom:1px dashed #7A3A62}
.mt-slip>div{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin:14px 0;font-size:12px}
.mt-slip>div b{display:block;font-size:24px}
.mt-slip>p.mt-msg{display:block;border:0;color:#FFD1E8;text-align:center;margin-bottom:8px}
.mt .mt-msg button,.mt .mt-share{color:#FFD1E8!important}
.mt .mt-go{width:100%;border:0;border-radius:14px;padding:14px;background:#fff;color:#A4006B;font-weight:700;font-size:18px}
.mt .mt-go:disabled{opacity:.45;cursor:not-allowed}
.mt-share{display:block;margin:10px auto 0;font-size:14px}
`;
