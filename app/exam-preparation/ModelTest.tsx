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

  const chosen = SUBJECTS.filter((s) => picked.includes(s.g));
  const sum = chosen.reduce((n, s) => n + (per[s.g] || 0), 0);
  const short = avail ? chosen.filter((s) => (per[s.g] || 0) > (avail[s.g] || 0)) : [];
  const problem = !avail ? "লোড হচ্ছে..." : !chosen.length ? "অন্তত একটি বিষয় বেছে নিন।"
    : chosen.some((s) => !per[s.g]) ? "নির্বাচিত প্রতিটি বিষয়ে অন্তত ১টি প্রশ্ন দিন।"
    : short.length ? short.map((s) => `${s.name}-এ আছে ${bn(avail[s.g] || 0)}টি প্রশ্ন`).join(", ") + "। সংখ্যা কমান।"
    : sum > 200 ? "মোট প্রশ্ন ২০০টির বেশি হবে না।" : "";
  // চাকার প্রতিটি অংশের শুরু ও শেষ
  let at = 0;
  const ring = chosen.map((s) => { const from = at; at += sum ? ((per[s.g] || 0) / sum) * 100 : 0; return `${s.c} ${from}% ${at}%`; }).join(",");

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
      <header className="mt-hero">
        <div className="mt-dial" style={{ background: sum ? `conic-gradient(${ring})` : "#6B2A52" }}>
          <div role="status"><b>{bn(sum)}</b><span>মোট প্রশ্ন</span></div>
        </div>
        <div>
          <h2>বিষয় নির্বাচন করুন</h2>
          <p>নিজের প্রশ্নপত্র নিজেই সাজান</p>
        </div>
      </header>

      <div className="mt-body">
        <div>
          <div className="mt-mosaic">
            {SUBJECTS.map((s) => <button type="button" key={s.g} aria-pressed={picked.includes(s.g)} onClick={() => toggle(s.g)} style={{ ["--c" as any]: s.c }}>
              <i aria-hidden="true">{s.mark}</i>
              <b>{s.name}</b>
              <small>{avail ? `${bn(avail[s.g] || 0)}টি প্রশ্ন আছে` : s.note}</small>
              <em>{picked.includes(s.g) ? "✓ নির্বাচিত" : "+ যোগ করুন"}</em>
            </button>)}
          </div>

          {chosen.length > 0 && <>
            <h3>কোন বিষয় থেকে কয়টি?</h3>
            <div className="mt-mixer">
              {chosen.map((s) => <div key={s.g} style={{ ["--c" as any]: s.c }}>
                <button type="button" aria-label={`${s.name} ৫টি বাড়ান`} onClick={() => set(s.g, (per[s.g] || 0) + 5)}>+</button>
                <span className="mt-tube" aria-hidden="true"><span style={{ height: `${Math.min(100, per[s.g] || 0)}%` }} /></span>
                <input inputMode="numeric" aria-label={`${s.name} প্রশ্নসংখ্যা`} value={bn(per[s.g] || 0)} onFocus={(e) => e.target.select()} onChange={(e) => set(s.g, Number(e.target.value.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/\D/g, "")))} />
                <button type="button" aria-label={`${s.name} ৫টি কমান`} onClick={() => set(s.g, (per[s.g] || 0) - 5)}>−</button>
                <small>{s.name}</small>
              </div>)}
            </div>
            <p className="mt-hint">+ / − চাপলে ৫টি করে বদলাবে, অথবা সংখ্যায় চাপ দিয়ে লিখুন।</p>
          </>}
        </div>

        <section className="mt-admit" aria-label="প্রবেশপত্র ও পরীক্ষার সারসংক্ষেপ">
          <div className="mt-head"><b>প্রবেশপত্র</b><span>BDNursingJobs মডেল টেস্ট</span></div>
          <label>পরীক্ষার্থীর নাম<input placeholder="নাম লিখুন" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>মোবাইল নম্বর<input placeholder="01XXXXXXXXX" inputMode="tel" autoComplete="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></label>
          <table><tbody>
            {chosen.map((s) => <tr key={s.g}><th>{s.name}</th><td>{bn(per[s.g] || 0)}টি</td></tr>)}
            <tr><th>মোট প্রশ্ন</th><td>{bn(sum)}টি</td></tr>
            <tr><th>সময়</th><td>{bn(sum)} মিনিট</td></tr>
            <tr><th>নেগেটিভ মার্ক</th><td>{neg > 0 ? `প্রতি ভুলে ${bn(neg)}` : "নেই"}</td></tr>
          </tbody></table>
          <div className="mt-stub">
            {(err || problem) && <p role="alert">{err || problem}{!avail && err && <button type="button" onClick={load}>আবার চেষ্টা</button>}</p>}
            <button type="button" className="mt-go" disabled={!!problem || busy} onClick={go}>{busy ? "প্রস্তুত হচ্ছে..." : "পরীক্ষা শুরু করুন"}</button>
            {!problem && <button type="button" onClick={share}>{shared || "এই বিন্যাসের লিংক শেয়ার করুন"}</button>}
          </div>
        </section>
      </div>
    </div>
  );
}

const CSS = `
.pagehead+section.wrap{margin-top:12px!important}
.pagehead{display:none}
.mt{max-width:960px;margin:0 auto;padding-bottom:96px;color:#2A0E20}
.mt button,.mt input{font:inherit;color:inherit}
.mt button{cursor:pointer}
.mt button:focus-visible,.mt input:focus-visible{outline:3px solid #EF7FB8;outline-offset:2px}
.mt-hero{display:flex;align-items:center;gap:18px;background:#350023;color:#fff;border-radius:24px 24px 90px 24px;padding:22px 18px}
.mt-hero h2{margin:0;font-size:21px;line-height:1.35}.mt-hero p{margin:4px 0 0;color:#F3BEDB;font-size:14px}
.mt-dial{width:126px;height:126px;flex:none;border-radius:50%;padding:11px;box-sizing:border-box}
.mt-dial div{width:100%;height:100%;border-radius:50%;background:#350023;display:flex;flex-direction:column;align-items:center;justify-content:center}
.mt-dial b{font-size:38px;line-height:1.1}.mt-dial span{font-size:12px;color:#F3BEDB}
.mt-body{display:grid;gap:22px;margin-top:16px;grid-template-columns:minmax(0,1fr)}
.mt-mosaic{display:grid;grid-template-columns:1fr 1fr;gap:4px;border-radius:28px;overflow:hidden}
.mt-mosaic button{position:relative;overflow:hidden;min-height:138px;border:0;padding:14px;text-align:left;background:#fff;display:flex;flex-direction:column;justify-content:flex-end}
.mt-mosaic i{position:absolute;right:6px;top:-6px;font-style:normal;font-size:68px;font-weight:700;color:var(--c);opacity:.14}
.mt-mosaic b{font-size:17px;line-height:1.3}.mt-mosaic small{font-size:12px;opacity:.75}
.mt-mosaic em{font-style:normal;font-size:13px;margin-top:8px;color:var(--c);font-weight:700}
.mt .mt-mosaic button[aria-pressed="true"]{background:var(--c);color:#fff}
.mt-mosaic [aria-pressed="true"] i{color:#fff;opacity:.3}.mt-mosaic [aria-pressed="true"] em{color:#fff}
.mt h3{margin:22px 0 10px;font-size:18px;text-align:center}
.mt-mixer{display:flex;justify-content:space-around;gap:6px;background:#fff;border-radius:28px;padding:18px 6px}
.mt-mixer>div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.mt-mixer button{width:42px;height:42px;border-radius:50%;border:0;background:#FBEAF4;font-size:22px}
.mt-tube{width:22px;height:130px;border-radius:14px;background:#F5E8F0;display:flex;align-items:flex-end;overflow:hidden}
.mt-tube span{width:100%;background:var(--c);transition:height .25s}
.mt-mixer input{width:100%;max-width:64px;border:0;background:none;text-align:center;font-size:24px;font-weight:700;padding:0}
.mt-mixer small{font-size:12px;line-height:1.3}
.mt-hint{font-size:12px;color:#78596C;text-align:center;margin:8px 0 0}
.mt-admit{background:#fff;border-radius:18px;overflow:hidden;align-self:start}
.mt-head{background:#A4006B;color:#fff;text-align:center;padding:12px}.mt-head b{display:block;font-size:20px}.mt-head span{font-size:12px}
.mt-admit label{display:block;margin:14px 16px 0;font-size:12px;color:#78596C}
.mt-admit label input{display:block;width:100%;box-sizing:border-box;border:0;border-bottom:1px dotted #9B6D87;background:none;color:#2A0E20;font-size:17px;padding:6px 0}
.mt-admit table{width:calc(100% - 32px);margin:14px 16px;border-collapse:collapse;font-size:14px}
.mt-admit th,.mt-admit td{padding:7px 0;border-bottom:1px solid #F3E3EC;text-align:left;font-weight:400}
.mt-admit td{text-align:right;font-weight:700}
.mt-stub{position:relative;border-top:2px dashed #DDBCD0;padding:16px;text-align:center}
.mt-stub:before,.mt-stub:after{content:"";position:absolute;top:-11px;width:20px;height:20px;border-radius:50%;background:#FBF6F9}
.mt-stub:before{left:-10px}.mt-stub:after{right:-10px}
.mt-stub p{margin:0 0 10px;color:#A32020;font-size:14px}
.mt-stub button{border:0;background:none;text-decoration:underline;font-size:14px;margin-top:8px}
.mt .mt-stub .mt-go{width:100%;margin:0;text-decoration:none;background:#A4006B;color:#fff;border-radius:40px;padding:14px;font-size:18px;font-weight:700}
.mt .mt-go:disabled{opacity:.4;cursor:not-allowed}
@media(min-width:860px){.mt-body{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}}
`;
