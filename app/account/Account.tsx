"use client";
import { useEffect, useState } from "react";
import { rpc, bn, fmtDT } from "../lib/mcq";
import Icon from "./Icon";
import PremiumPopup from "../exam-preparation/PremiumPopup";
import "./premium.css";

const ERR: Record<string, string> = {
  invalid_name: "সঠিক নাম লিখুন।", invalid_mobile: "সঠিক মোবাইল নম্বর দিন।", weak_password: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।",
  mobile_used: "এই নম্বরে আগে থেকেই অ্যাকাউন্ট আছে।", bad_login: "নম্বর বা পাসওয়ার্ড সঠিক নয়।", too_many: "কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  invalid_trx: "সঠিক TrxID দিন।", duplicate_trx: "এই TrxID আগে জমা হয়েছে।", pending_exists: "আপনার একটি পেমেন্ট যাচাইয়ের অপেক্ষায় আছে।", wrong_password: "বর্তমান পাসওয়ার্ড সঠিক নয়।",
};
const STATUS: Record<string, string> = { pending: "অপেক্ষমাণ", approved: "অনুমোদিত", rejected: "বাতিল" };
const FEATURES = [
  ["star", "আনলিমিটেড MCQ পরীক্ষা", "যেকোনো সময়", "/exam-preparation"],
  ["book", "পছন্দমতো প্রশ্ন নির্বাচন", "বিষয় ও সংখ্যা বেছে নিন", "/exam-preparation"],
  ["job", "সব বিষয়ের পরীক্ষা", "মডেল টেস্ট", "/exam-preparation?tab=exam"],
  ["clock", "পরীক্ষার সময় নির্ধারণ", "নিজের মতো সময়", "time"],
  ["user", "পরীক্ষার ইতিহাস", "সব পরীক্ষা দেখুন", "history"],
  ["help", "বিস্তারিত ফলাফল", "উত্তর ও ব্যাখ্যা", "history"],
] as const;
const api = (action: string, args?: object) =>
  fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, args }) })
    .then((r) => r.json()).catch(() => ({ error: "server" }));

export default function Account() {
  const [me, setMe] = useState<any>(undefined);
  const [f, setF] = useState<Record<string, string>>({ method: "bkash" });
  const [reg, setReg] = useState(false);
  const [tab, setTab] = useState("");
  const [msg, setMsg] = useState("");
  const [res, setRes] = useState<any>(null);
  const [min, setMin] = useState("");
  const load = () => api("me").then((d) => setMe(d.id ? d : null));
  useEffect(() => {
    if (location.search.includes("pay=1")) { setReg(true); setTab("pay"); }
    try { setMin(localStorage.getItem("bnj_minutes") || ""); } catch {}
    load();
  }, []);
  const toggle = (k: string) => { setTab(tab === k ? "" : k); setMsg(""); };
  const field = (k: string, ph: string, type = "text") => (
    <label className="sb-f"><input type={type} aria-label={ph} placeholder={ph} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
  );
  async function run(action: string) {
    if (action === "register" && f.password !== f.confirm) return setMsg("দুটি পাসওয়ার্ড মিলছে না।");
    const d = await api(action, f);
    if (!d.ok) return setMsg(ERR[d.error] || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    setMsg(action === "pay" ? "জমা হয়েছে। যাচাইয়ের পর Premium চালু হবে।" : action === "update" ? "সেভ হয়েছে।" : "");
    if (action === "update") setF({ method: "bkash" });
    if (action === "logout") try { localStorage.removeItem("bnj_minutes"); } catch {}
    await load();
    window.dispatchEvent(new Event("bnj-auth"));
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
  const row = (k: string, icon: any, label: string, sub: string) => (
    <button className="pm-row" aria-expanded={tab === k} onClick={() => toggle(k)}><Icon n={icon} /><span>{label}<small>{sub}</small></span><i>›</i></button>
  );
  return (
    <div className="pm">
      <PremiumPopup />
      <div className="pm-card pm-head">
        <div className="pm-ava" style={{ overflow: "hidden", padding: 0 }}>
<svg viewBox="0 0 80 80" width="100%" height="100%" role="img" aria-label="নার্স অবতার">
<rect width="80" height="80" fill="#FCE4F1"/>
<path d="M19 50C14 20 27 14 40 14s26 6 21 36l-6 8H25z" fill="#5B0A3C"/>
<path d="M12 80c2-17 13-23 28-23s26 6 28 23z" fill="#A80A6E"/>
<path d="M32 58l8 10 8-10z" fill="#fff"/>
<ellipse cx="40" cy="40" rx="14" ry="16" fill="#F2C3A0"/>
<path d="M26 35c9 0 18-3 22-8 1 4 3 7 6 8 0-10-6-16-14-16s-14 6-14 16z" fill="#5B0A3C"/>
<path d="M25 24l3-14q12-5 24 0l3 14q-15-6-30 0z" fill="#fff"/>
<path d="M38 11h4v3h3v4h-3v3h-4v-3h-3v-4h3z" fill="#C4117F"/>
<circle cx="35" cy="41" r="1.7" fill="#3A1028"/><circle cx="45" cy="41" r="1.7" fill="#3A1028"/>
<path d="M35 48q5 4 10 0" stroke="#8C2F4F" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
</svg></div>
        <div className="pm-info">
          <b>{me.name}</b>
          <span className={me.premium ? "pm-gold" : "pm-free"}>{me.premium ? "👑 Premium" : "ফ্রি সদস্য"}</span>
          <small>📞 {me.mobile}</small>
          <small>সদস্যতা: {fmtDT(me.created)}</small>
          <small>ID: {me.id.slice(0, 8)}</small>
        </div>
        <div className="pm-side">
          <small>{me.premium ? "✅ প্রিমিয়াম সক্রিয়" : "🔒 প্রিমিয়াম নিষ্ক্রিয়"}</small>
          <small>{me.premium ? `মেয়াদ: ${fmtDT(me.until)}` : `৳${bn(me.price)} / ${bn(me.days)} দিন`}</small>
          <button className="pm-btn" onClick={() => toggle("pay")}>{me.premium ? "Renew" : "👑 Premium নিন"}</button>
        </div>
      </div>
      {tab === "pay" && (
        <div className="sbx">
          <span>Send Money ৳{bn(me.price)} — বিকাশ: <b>{me.numbers?.bkash || "বন্ধ"}</b> · নগদ: <b>{me.numbers?.nagad || "বন্ধ"}</b></span>
          <select className="mq-in" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}><option value="bkash">বিকাশ</option><option value="nagad">নগদ</option></select>
          {field("sender", "যে নম্বর থেকে পাঠিয়েছেন", "tel")}
          {field("trx", "Transaction ID")}
          <button className="sb-go" disabled={!me.numbers?.[f.method]} onClick={() => run("pay")}>পেমেন্ট জমা দিন</button>
          {me.payments.map((p: any) => <small key={p.id}>{p.trx_id} · ৳{bn(p.amount)} · {STATUS[p.status]}{p.reason ? ` (${p.reason})` : ""}</small>)}
        </div>
      )}
      {msg && <p role="status">{msg}</p>}
      <div className="pm-panel">
        <h3>👑 প্রিমিয়াম সুবিধাসমূহ</h3>
        <div className="pm-grid2">
          {FEATURES.map(([i, t, s, to]) => (
            <button className="pm-tile" key={t} onClick={() => !me.premium ? window.dispatchEvent(new Event("bnj-premium")) : to.startsWith("/") ? location.assign(to) : toggle(to)}>
              <Icon n={i} /><span>{t}<small>{s}</small></span>{me.premium ? <i>›</i> : <Icon n="lock" s={16} />}
            </button>
          ))}
        </div>
      </div>
      {me.premium && tab === "time" && (
        <div className="sbx">
          <select className="mq-in" aria-label="পরীক্ষার সময়" value={min} onChange={(e) => { setMin(e.target.value); try { localStorage.setItem("bnj_minutes", e.target.value); } catch {} }}>
            <option value="">স্বাভাবিক সময়</option>
            {[5, 10, 15, 20, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{bn(m)} মিনিট</option>)}
          </select>
          <small>পরের নতুন পরীক্ষা থেকে এই সময় কার্যকর হবে।</small>
        </div>
      )}
      {me.premium && tab === "history" && (
        <div className="sbx">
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
      <div className="pm-panel">
        <h3>⚙️ অ্যাকাউন্ট অপশন</h3>
        {row("edit", "user", "প্রোফাইল এডিট করুন", "নাম আপডেট করুন")}
        {tab === "edit" && <div className="sbx">{field("newname", "নতুন নাম")}<button className="pm-btn" onClick={() => run("update")}>সেভ করুন</button></div>}
        {row("pass", "lock", "পাসওয়ার্ড পরিবর্তন", "নিরাপত্তার জন্য")}
        {tab === "pass" && <div className="sbx">{field("old", "বর্তমান পাসওয়ার্ড", "password")}{field("newpass", "নতুন পাসওয়ার্ড", "password")}<button className="pm-btn" onClick={() => run("update")}>পাসওয়ার্ড বদলান</button></div>}
        {row("set", "star", "অ্যাকাউন্ট সেটিংস", "সদস্যপদ ও পেমেন্ট")}
        {tab === "set" && <div className="sbx"><span>অ্যাকাউন্ট ID: {me.id.slice(0, 8)}</span><button className="pm-btn" onClick={() => toggle("pay")}>পেমেন্ট ও মেয়াদ</button></div>}
        <a className="pm-row" href="/contact"><Icon n="help" /><span>সাহায্য ও সাপোর্ট<small>আমাদের সাথে যোগাযোগ করুন</small></span><i>›</i></a>
        <button className="pm-row" onClick={() => run("logout")}><Icon n="out" /><span>লগআউট<small>এই অ্যাকাউন্ট থেকে বের হন</small></span><i>›</i></button>
      </div>
    </div>
  );
}
