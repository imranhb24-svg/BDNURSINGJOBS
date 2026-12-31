"use client";
import { useEffect, useState } from "react";
import { rpc, bn, fmtDT } from "../lib/mcq";

const ERR: Record<string, string> = {
  invalid_name: "সঠিক নাম লিখুন।", invalid_mobile: "সঠিক মোবাইল নম্বর দিন।", weak_password: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।",
  mobile_used: "এই নম্বরে আগে থেকেই অ্যাকাউন্ট আছে।", bad_login: "নম্বর বা পাসওয়ার্ড সঠিক নয়।", too_many: "কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  invalid_trx: "সঠিক TrxID দিন।", duplicate_trx: "এই TrxID আগে জমা হয়েছে।", pending_exists: "আপনার একটি পেমেন্ট যাচাইয়ের অপেক্ষায় আছে।",
};
const STATUS: Record<string, string> = { pending: "অপেক্ষমাণ", approved: "অনুমোদিত", rejected: "বাতিল" };
const api = (action: string, args?: object) =>
  fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, args }) })
    .then((r) => r.json()).catch(() => ({ error: "server" }));

export default function Account() {
  const [me, setMe] = useState<any>(undefined);
  const [f, setF] = useState<Record<string, string>>({ method: "bkash" });
  const [reg, setReg] = useState(true);
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<any>(null);
  const load = () => api("me").then((d) => setMe(d.id ? d : null));
  useEffect(() => { load(); }, []);
  const field = (k: string, ph: string, type = "text") => (
    <label className="sb-f"><input type={type} aria-label={ph} placeholder={ph} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
  );
  async function run(action: string) {
    if (action === "register" && f.password !== f.confirm) return setMsg("দুটি পাসওয়ার্ড মিলছে না।");
    const d = await api(action, f);
    setMsg(d.ok ? (action === "pay" ? "জমা হয়েছে। যাচাইয়ের পর Premium চালু হবে।" : "") : ERR[d.error] || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    if (d.ok) load();
  }
  async function open(x: any) {
    try { setRes({ id: x.id, ...(await rpc<any>("get_mcq_result", { p_attempt: x.id, p_token: x.token })) }); }
    catch { setMsg("ফলাফল পাওয়া যায়নি।"); }
  }
  if (me === undefined) return <p>লোড হচ্ছে...</p>;
  if (!me) return (
    <div className="sbx">
      <h3>{reg ? "অ্যাকাউন্ট তৈরি করুন" : "লগইন করুন"}</h3>
      {reg && field("name", "আপনার নাম")}
      {field("mobile", "মোবাইল নম্বর", "tel")}
      {field("password", "পাসওয়ার্ড", "password")}
      {reg && field("confirm", "পাসওয়ার্ড আবার লিখুন", "password")}
      <button className="sb-go" onClick={() => run(reg ? "register" : "login")}>{reg ? "রেজিস্ট্রেশন" : "লগইন"}</button>
      <button className="sb-share" onClick={() => { setReg(!reg); setMsg(""); }}>{reg ? "অ্যাকাউন্ট আছে? লগইন" : "নতুন অ্যাকাউন্ট"}</button>
      {!reg && <small>পাসওয়ার্ড ভুলে গেলে আমাদের সাথে যোগাযোগ করুন।</small>}
      {msg && <p role="status">{msg}</p>}
    </div>
  );
  const done = me.exams.filter((x: any) => x.status === "submitted");
  const total = done.reduce((n: number, x: any) => n + Number(x.marks), 0);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div className="sbx">
        <h3>{me.name} {me.premium && <span title="Premium" aria-label="Premium" style={{ color: "#1877F2" }}>✔</span>}</h3>
        <span>{me.mobile} · যোগদান {fmtDT(me.created)}</span>
        <small>ID: {me.id.slice(0, 8)}</small>
        <b>{me.premium ? `Premium · বাকি ${bn(Math.ceil((Date.parse(me.until) - Date.now()) / 864e5))} দিন` : "ফ্রি সদস্য"}</b>
        {me.premium && <span>শুরু {fmtDT(me.since)} · শেষ {fmtDT(me.until)}</span>}
      </div>
      <div className="sbx">
        <h3>{me.premium ? "Renew করুন" : "Premium নিন"} · ৳{bn(me.price)} / {bn(me.days)} দিন</h3>
        <span>Send Money — বিকাশ: <b>{me.numbers?.bkash || "বন্ধ"}</b> · নগদ: <b>{me.numbers?.nagad || "বন্ধ"}</b></span>
        <select className="mq-in" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}><option value="bkash">বিকাশ</option><option value="nagad">নগদ</option></select>
        {field("sender", "যে নম্বর থেকে পাঠিয়েছেন", "tel")}
        {field("trx", "Transaction ID")}
        <button className="sb-go" disabled={!me.numbers?.[f.method]} onClick={() => run("pay")}>পেমেন্ট জমা দিন</button>
        {msg && <p role="status">{msg}</p>}
        {me.payments.map((p: any) => <small key={p.id}>{p.trx_id} · ৳{bn(p.amount)} · {STATUS[p.status]}{p.reason ? ` (${p.reason})` : ""}</small>)}
      </div>
      <div className="sbx">
        <h3>পরীক্ষার ইতিহাস</h3>
        <span>পরীক্ষা {bn(me.exams.length)} · প্রশ্ন {bn(done.reduce((n: number, x: any) => n + x.total, 0))} · মোট নম্বর {bn(total)} · গড় {bn(done.length ? total / done.length : 0)} · সর্বোচ্চ {bn(Math.max(0, ...done.map((x: any) => Number(x.marks))))}</span>
        {me.exams.map((x: any) => (
          <div key={x.id}>
            <button className="sb-share" disabled={x.status !== "submitted"} onClick={() => open(x)}>
              {x.title} · {x.subject || "মিশ্র"} · {fmtDT(x.at)} · {x.status === "submitted" ? `${bn(x.marks)}/${bn(x.total)} (সঠিক ${bn(x.correct)}, ভুল ${bn(x.wrong)})` : "অসমাপ্ত"}
            </button>
            {res?.id === x.id && res.review?.map((q: any, i: number) => (
              <p key={q.id}>{bn(i + 1)}. {q.question}<br />আপনার উত্তর: {q.selected ? q[q.selected.toLowerCase()] : "দেননি"}<br />সঠিক: {q[q.correct.toLowerCase()]}<br /><small>{q.explanation}</small></p>
            ))}
          </div>
        ))}
      </div>
      <button className="sb-share" onClick={() => run("logout")}>লগআউট</button>
    </div>
  );
}
