"use client";
import { useEffect, useState } from "react";
import { rpc, bn, fmtDT } from "../lib/mcq";
import Icon from "./Icon";
import "./premium.css";

const ERR: Record<string, string> = {
  wrong_password: "বর্তমান পাসওয়ার্ড সঠিক নয়।",
  invalid_name: "সঠিক নাম লিখুন।", invalid_mobile: "সঠিক মোবাইল নম্বর দিন।", weak_password: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।",
  mobile_used: "এই নম্বরে আগে থেকেই অ্যাকাউন্ট আছে।", bad_login: "নম্বর বা পাসওয়ার্ড সঠিক নয়।", too_many: "কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  invalid_trx: "সঠিক TrxID দিন।", duplicate_trx: "এই TrxID আগে জমা হয়েছে।", pending_exists: "আপনার একটি পেমেন্ট যাচাইয়ের অপেক্ষায় আছে।",
};
const STATUS: Record<string, string> = { pending: "অপেক্ষমাণ", approved: "অনুমোদিত", rejected: "বাতিল" };
const api = (action: string, args?: object) =>
  fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, args }) })
    .then((r) => r.json()).catch(() => ({ error: "server" }));

export default function Account({ jobs }: { jobs: number }) {
  const [tab, setTab] = useState("");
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
    if (d.ok && action === "update") setF({ method: "bkash" });
    setMsg(d.ok ? (action === "pay" ? "জমা হয়েছে। যাচাইয়ের পর Premium চালু হবে।" : action === "update" ? "সেভ হয়েছে।" : "") : ERR[d.error] || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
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
  const row = (key: string, icon: any, label: string) => (
    <button className="pm-row" aria-expanded={tab === key} onClick={() => { setTab(tab === key ? "" : key); setMsg(""); }}><Icon n={icon} />{label}<i>›</i></button>
  );
  return (
    <div className="pm">
      <div className="pm-card" style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ position: "relative", border: "4px solid #ffc933", borderRadius: 99, padding: 10, background: "#7a004c", filter: "brightness(1.05)" }}>
          <svg width="46" height="46" viewBox="0 0 24 24" style={{ fill: "#fff" }} aria-hidden="true"><path d="M12 12a5 5 0 100-10 5 5 0 000 10zm0 2c-5 0-9 2.500-9 6v1h18v-1c0-3.500-4-6-9-6z" /></svg>
          {me.premium && <span style={{ position: "absolute", top: -14, right: -8, fontSize: 24 }}>👑</span>}
        </div>
        <div style={{ display: "grid", gap: 3 }}>
          <b style={{ fontSize: 22 }}>{me.name} {me.premium && <span aria-label="Verified" style={{ display: "inline-block", background: "#1877F2", color: "#fff", borderRadius: 99, width: 22, height: 22, fontSize: 14, textAlign: "center", lineHeight: "22px" }}>✓</span>}</b>
          <span>📞 {me.mobile}</span>
          <small>📅 যোগদান: {fmtDT(me.created)}</small>
          <small>ID: {me.id.slice(0, 8)}</small>
        </div>
      </div>
      <div className="pm-card pm-dark">
        <div style={{ fontSize: 22, fontWeight: 800 }}>👑 {me.premium ? "Premium Member" : "ফ্রি সদস্য"} {me.premium && <span className="pm-gold">✓ Active</span>}</div>
        <div>{me.premium ? "আপনি এখন প্রিমিয়াম মেম্বার" : "প্রিমিয়াম নিয়ে আনলিমিটেড পরীক্ষা দিন"}</div>
        {me.premium && <div>মেয়াদ শেষ হবে: {bn(Math.ceil((Date.parse(me.until) - Date.now()) / 864e5))} দিন পরে • {fmtDT(me.until)}</div>}
      </div>
      <div className="pm-grid">
        <div className="pm-card"><Icon n="job" s={30} /><div>{bn(jobs)}টি<br />মোট চাকরি</div></div>
        <div className="pm-card"><Icon n="book" s={30} /><div>৪টি<br />বিষয়</div></div>
        <div className="pm-card"><Icon n="star" s={30} /><div>প্রিমিয়াম<br />{me.premium ? "সুবিধা সক্রিয়" : "নিষ্ক্রিয়"}</div></div>
      </div>
      <div className="pm-card" style={{ background: "#fff" }}>
        <b>⚙️ একাউন্ট সেটিংস</b>
        {row("edit", "user", "প্রোফাইল এডিট করুন")}
        {tab === "edit" && <div className="sbx">{field("newname", "নতুন নাম")}<button className="pm-btn" onClick={() => run("update")}>নাম সেভ করুন</button></div>}
        {row("pass", "lock", "পাসওয়ার্ড পরিবর্তন করুন")}
        {tab === "pass" && <div className="sbx">{field("old", "বর্তমান পাসওয়ার্ড", "password")}{field("newpass", "নতুন পাসওয়ার্ড", "password")}<button className="pm-btn" onClick={() => run("update")}>পাসওয়ার্ড বদলান</button></div>}
        {row("pay", "star", me.premium ? "Premium Renew করুন" : "Premium নিন")}
        {tab === "pay" && (
      <div className="sbx">
        <h3>{me.premium ? "Renew করুন" : "Premium নিন"} · ৳{bn(me.price)} / {bn(me.days)} দিন</h3>
        <span>Send Money — বিকাশ: <b>{me.numbers?.bkash || "বন্ধ"}</b> · নগদ: <b>{me.numbers?.nagad || "বন্ধ"}</b></span>
        <select className="mq-in" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}><option value="bkash">বিকাশ</option><option value="nagad">নগদ</option></select>
        {field("sender", "যে নম্বর থেকে পাঠিয়েছেন", "tel")}
        {field("trx", "Transaction ID")}
        <button className="sb-go" disabled={!me.numbers?.[f.method]} onClick={() => run("pay")}>পেমেন্ট জমা দিন</button>
        {me.payments.map((p: any) => <small key={p.id}>{p.trx_id} · ৳{bn(p.amount)} · {STATUS[p.status]}{p.reason ? ` (${p.reason})` : ""}</small>)}
      </div>
        )}
        {row("history", "clock", "পরীক্ষার ইতিহাস")}
        {tab === "history" && (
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
        )}
        <a className="pm-row" href="/contact"><Icon n="help" />সাপোর্ট ও সহায়তা<i>›</i></a>
        <button className="pm-row" onClick={() => run("logout")}><Icon n="out" />লগআউট করুন<i>›</i></button>
        {msg && <p role="status">{msg}</p>}
      </div>
      <div className="pm-card" style={{ textAlign: "center", fontWeight: 700 }}>💗 BD Nursing Jobs-এ সাথে থাকার জন্য ধন্যবাদ!</div>
    </div>
  );
}
