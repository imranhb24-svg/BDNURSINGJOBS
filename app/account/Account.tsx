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
  invalid_email: "সঠিক ইমেইল দিন।", email_used: "এই ইমেইল অন্য অ্যাকাউন্টে আছে।", bad_code: "কোড সঠিক নয় বা মেয়াদ শেষ।", mail_failed: "ইমেইল পাঠানো যায়নি। পরে চেষ্টা করুন।",
};
const STATUS: Record<string, string> = { pending: "অপেক্ষমাণ", approved: "অনুমোদিত", rejected: "বাতিল" };
const FEATURES = [
  ["star", "আনলিমিটেড MCQ পরীক্ষা", "যেকোনো সময় যত খুশি MCQ অনুশীলন।", `/exam-preparation?tab=${encodeURIComponent("নার্সিং টেকনিক্যাল")}`],
  ["book", "নিজের মতো পরীক্ষা তৈরি", "বিষয়, টপিক ও প্রশ্নসংখ্যা নিজেই নির্বাচন।", "/exam-preparation?tab=exam"],
  ["job", "প্রিমিয়াম মডেল টেস্ট", "পূর্ণাঙ্গ ও পরীক্ষার আদলে তৈরি মডেল টেস্ট।", "/exam-preparation"],
  ["help", "বিস্তারিত প্রশ্নের ব্যাখ্যা", "সঠিক উত্তর, ব্যাখ্যা ও শেখার উপকরণ।", "/account/learn?v=explain"],
  ["user", "পারফরম্যান্স বিশ্লেষণ", "কোন বিষয়ে ভালো ও কোন বিষয়ে দুর্বল তা জানুন।", "/account/learn?v=stats"],
  ["clock", "পরীক্ষার ইতিহাস ও অগ্রগতি", "আগের পরীক্ষা, নম্বর ও উন্নতির রেকর্ড দেখুন।", "history"],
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
  const [forgot, setForgot] = useState(0);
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
  async function recover() {
    if (forgot === 2 && f.password !== f.confirm) return setMsg("দুটি পাসওয়ার্ড মিলছে না।");
    const d = await api(forgot === 1 ? "forgot" : "reset", f);
    if (!d.ok) return setMsg(ERR[d.error] || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    if (forgot === 1) { setForgot(2); setF({ ...f, password: "", confirm: "" }); setMsg("এই ইমেইলে অ্যাকাউন্ট থাকলে কোড পাঠানো হয়েছে। Spam ফোল্ডারও দেখুন।"); }
    else { setForgot(0); setF({ method: "bkash" }); setMsg("পাসওয়ার্ড বদলেছে। এখন লগইন করুন।"); }
  }
  async function saveEmail() {
    const d = await api("email_set", { email: f.email, password: f.epass });
    if (!d.ok) return setMsg(ERR[d.error] || "সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    setMsg("ইমেইল সেভ হয়েছে।"); setF({ method: "bkash" }); await load();
  }
  async function open(x: any) {
    try { setRes({ id: x.id, ...(await rpc<any>("get_mcq_result", { p_attempt: x.id, p_token: x.token })) }); }
    catch { setMsg("ফলাফল পাওয়া যায়নি।"); }
  }
  if (me === undefined) return <p>লোড হচ্ছে...</p>;
  if (!me && forgot) return (
    <div className="sbx">
      <h3>পাসওয়ার্ড রিসেট</h3>
      {field("email", "আপনার অ্যাকাউন্টের ইমেইল", "email")}
      {forgot === 2 && <>{field("code", "ইমেইলে পাওয়া ৬ সংখ্যার কোড")}{field("password", "নতুন পাসওয়ার্ড", "password")}{field("confirm", "নতুন পাসওয়ার্ড আবার লিখুন", "password")}</>}
      <button className="sb-go" onClick={recover}>{forgot === 1 ? "কোড পাঠান" : "পাসওয়ার্ড বদলান"}</button>
      <button className="sb-share" onClick={() => { setForgot(0); setMsg(""); }}>লগইনে ফিরে যান</button>
      <small>অ্যাকাউন্টে ইমেইল যোগ করা না থাকলে আমাদের সাথে যোগাযোগ করুন।</small>
      {msg && <p role="status">{msg}</p>}
    </div>
  );
  if (!me) return (
    <div className="sbx">
      <h3>{reg ? "অ্যাকাউন্ট তৈরি করুন" : "লগইন করুন"}</h3>
      {reg && field("name", "আপনার নাম")}
      {field("mobile", reg ? "মোবাইল নম্বর" : "মোবাইল নম্বর বা ইমেইল", reg ? "tel" : "text")}
      {reg && field("email", "ইমেইল (পাসওয়ার্ড ভুললে লাগবে)", "email")}
      {field("password", "পাসওয়ার্ড", "password")}
      {reg && field("confirm", "পাসওয়ার্ড আবার লিখুন", "password")}
      <button className="sb-go" onClick={() => run(reg ? "register" : "login")}>{reg ? "রেজিস্ট্রেশন" : "লগইন"}</button>
      <button className="sb-share" onClick={() => { setReg(!reg); setMsg(""); }}>{reg ? "অ্যাকাউন্ট আছে? লগইন" : "নতুন অ্যাকাউন্ট"}</button>
      {!reg && <button className="sb-share" onClick={() => { setForgot(1); setMsg(""); }}>পাসওয়ার্ড ভুলে গেছেন?</button>}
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
        <div className="pm-ava"><Icon n="user" s={40} /></div>
        <div className="pm-info">
          <b>{me.name}{me.premium && <svg width="18" height="18" viewBox="0 0 24 24" role="img" aria-label="ভেরিফায়েড" style={{ marginLeft: 6, verticalAlign: "-2px" }}><path fill="#1877F2" d="M12 1l2.6 2.1 3.3-.2.9 3.2 2.8 1.8L20.4 11l1.2 3.1-2.8 1.8-.9 3.2-3.3-.2L12 21l-2.6-2.1-3.3.2-.9-3.2-2.8-1.8L3.6 11 2.4 7.900l2.800-1.800.9-3.200 3.300.2z" /><path d="M7.500 11.200l3 3 6-6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}</b>
          <span className={me.premium ? "pm-gold" : "pm-free"}>{me.premium ? <><Icon n="crown" s={14} /> Premium</> : "ফ্রি সদস্য"}</span>
          <small><Icon n="phone" s={13} /> {me.mobile}</small>
          <small>সদস্যতা: {fmtDT(me.created)}</small>
          <small>ID: {me.id.slice(0, 8)}</small>
        </div>
        <div className="pm-side">
          <small>{me.premium ? "✅ প্রিমিয়াম সক্রিয়" : "🔒 প্রিমিয়াম নিষ্ক্রিয়"}</small>
          <small>{me.premium ? `মেয়াদ: ${fmtDT(me.until)}` : `৳${bn(me.price)} / ${bn(me.days)} দিন`}</small>
          <button className="pm-btn" onClick={() => toggle("pay")}>{me.premium ? "Renew" : <><Icon n="crown" s={15} /> Premium নিন</>}</button>
        </div>
      </div>
      <div className="sbx">
        <span>{me.email ? <>ইমেইল: <b>{me.email}</b></> : "পাসওয়ার্ড রিসেটের জন্য ইমেইল যোগ করুন"}</span>
        {tab === "email" ? <>
          {field("email", "ইমেইল", "email")}
          {field("epass", "আপনার বর্তমান পাসওয়ার্ড", "password")}
          <button className="sb-go" onClick={saveEmail}>ইমেইল সেভ করুন</button>
        </> : <button className="sb-share" onClick={() => toggle("email")}>{me.email ? "ইমেইল বদলান" : "ইমেইল যোগ করুন"}</button>}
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
        <h3><Icon n="crown" /> প্রিমিয়াম সুবিধাসমূহ</h3>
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
        <h3><Icon n="gear" /> অ্যাকাউন্ট অপশন</h3>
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
