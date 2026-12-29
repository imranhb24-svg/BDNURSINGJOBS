"use client";
import { useEffect, useState } from "react";
import { rpc, errText, bn } from "../lib/mcq";

// বিষয়ভিত্তিক পরীক্ষা ও মডেল টেস্ট (প্রশ্নব্যাংক থেকে)
export default function BankExam({ onStart }: { onStart: (d: any, form: { name: string; mobile: string; email: string }) => void }) {
  const [subs, setSubs] = useState<{ subject: string; total: number }[]>([]);
  const [mode, setMode] = useState<"" | "subject" | "model">("");
  const [neg, setNeg] = useState(0);
  const [sub, setSub] = useState("");
  const [count, setCount] = useState(20);
  const [form, setForm] = useState({ name: "", mobile: "", email: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    rpc<any[]>("mcq_bank_counts", {}).then((d) => setSubs(d || [])).catch(() => {});
    rpc<number>("mcq_bank_negative", {}).then((n) => setNeg(Number(n) || 0)).catch(() => {});
    try { const p = JSON.parse(localStorage.getItem("bnj_mcq_profile") || "null"); if (p) setForm((f) => ({ ...f, ...p })); } catch {}
  }, []);

  const all = subs.reduce((n, s) => n + Number(s.total), 0);
  if (!all) return null;
  const avail = mode === "model" ? all : Number(subs.find((s) => s.subject === sub)?.total || 0);

  async function go() {
    setErr("");
    if (mode === "subject" && !sub) return setErr("বিষয় নির্বাচন করুন।");
    setBusy(true);
    try {
      onStart(await rpc("start_bank_exam", { p_subject: mode === "subject" ? sub : null, p_count: count, p_name: form.name, p_mobile: form.mobile, p_email: form.email || null }), form);
    } catch (e) { setErr(errText(e)); }
    setBusy(false);
  }

  const field = { width: "100%", padding: "9px 12px", border: "1px solid #E5D5DE", borderRadius: 10, font: "inherit", background: "#fff", color: "inherit" } as const;
  return (
    <div className="panel" style={{ marginBottom: 14 }}>
      <div className="mq-chips" style={{ marginBottom: mode ? 10 : 0 }}>
        {([["subject", "বিষয়ভিত্তিক পরীক্ষা"], ["model", "মডেল টেস্ট"]] as const).map(([k, l]) =>
          <button key={k} className={mode === k ? "mq-chip on" : "mq-chip"} onClick={() => { setMode(mode === k ? "" : k); setErr(""); }}>{l}</button>)}
      </div>
      {mode && <div style={{ display: "grid", gap: 8 }}>
        {mode === "subject" && <select style={field} value={sub} onChange={(e) => setSub(e.target.value)} aria-label="বিষয়">
          <option value="">বিষয় নির্বাচন করুন</option>
          {subs.map((s) => <option key={s.subject} value={s.subject} disabled={!Number(s.total)}>{s.subject} ({bn(s.total)})</option>)}
        </select>}
        <div className="mq-chips">{[10, 20, 30, 50, 100, 200].map((n) => <button key={n} className={count === n ? "mq-chip on" : "mq-chip"} onClick={() => setCount(n)}>{bn(n)}টি</button>)}</div>
        <input style={field} placeholder="আপনার নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input style={field} placeholder="মোবাইল নম্বর" inputMode="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
        {avail > 0 && <p style={{ margin: 0, fontSize: 14 }}>{bn(Math.min(count, avail))}টি প্রশ্ন · সময় {bn(Math.min(count, avail))} মিনিট{neg > 0 ? ` · ভুল উত্তরে ${bn(neg)} নম্বর কাটা` : ""}</p>}
        {err && <div className="mq-err">{err}</div>}
        <button className="mq-btn" disabled={busy} onClick={go}>{busy ? "..." : "পরীক্ষা শুরু করুন"}</button>
      </div>}
    </div>
  );
}
