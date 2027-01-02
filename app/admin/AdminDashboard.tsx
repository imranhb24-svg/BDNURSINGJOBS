"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";
import { GROUPS, ITEMS, type AdminItem } from "./registry";
import AdminApp from "./AdminApp";
import McqAdmin from "./mcq/McqAdmin";
import AdsAdmin from "./ads/AdsAdmin";
import SiteAdmin from "./site/SiteAdmin";
import DemosAdmin from "./demos/DemosAdmin";
import RcAdmin from "./results-check/RcAdmin";

const bn = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("bn-BD"));
type Stat = { key: string; label: string; value: number | null; sub?: string; href: string; icon: string };
type Pending = { text: string; href: string };
type Recent = { id: string; kind: string; title: string; at: string; href: string };

async function count(table: string, filter: string, token: string): Promise<number | null> {
  try {
    const r = await fetch(`${sbUrl}/rest/v1/${table}?select=id&limit=1${filter ? "&" + filter : ""}`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${token}`, Prefer: "count=exact" },
      cache: "no-store",
    });
    if (r.status === 401) throw new Error("401");
    if (!r.ok) return null; // টেবিল না থাকলে বা অনুমতি না থাকলে "—" দেখাবে, নকল সংখ্যা নয়
    const n = Number((r.headers.get("content-range") || "").split("/")[1]);
    return Number.isFinite(n) ? n : null;
  } catch (e: any) {
    if (e?.message === "401") throw e;
    return null;
  }
}
async function recent(table: string, kind: string, href: string, token: string): Promise<Recent[]> {
  try {
    const r = await fetch(`${sbUrl}/rest/v1/${table}?select=id,title,created_at&order=created_at.desc&limit=5`, { headers: { apikey: sbKey, Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!r.ok) return [];
    return ((await r.json()) as any[]).map((x) => ({ id: `${table}-${x.id}`, kind, title: x.title, at: x.created_at, href }));
  } catch { return []; }
}

// সব ক্লাসের নাম ash- প্রিফিক্সে — ভেতরে বসানো পুরোনো অ্যাডমিন পেজের CSS-এর সাথে যেন না মেশে
const CSS = `
.ash,.ash *{box-sizing:border-box}
.ash{font-family:'Baloo Da 2','Hind Siliguri',sans-serif;background:#F6F1F5;min-height:100vh;color:#2A1E27;display:flex}
.ash-side{width:286px;flex:0 0 286px;background:#4A0029;color:#fff;position:sticky;top:0;height:100vh;overflow-y:auto;padding:14px 10px 30px;z-index:40}
.ash-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;padding:4px 8px 14px}
.ash-dot{width:36px;height:36px;border-radius:10px;background:#B0006D;display:inline-flex;align-items:center;justify-content:center}
.ash-gl{font-size:12.5px;letter-spacing:.3px;color:#E3B8D0;padding:14px 10px 4px}
.ash-nav{display:flex;width:100%;align-items:center;gap:8px;text-align:left;min-height:42px;padding:6px 10px;border:0;border-radius:10px;background:transparent;color:#fff;font:inherit;font-size:15px;line-height:1.3;cursor:pointer}
.ash-nav:hover{background:rgba(255,255,255,.1)}
.ash-nav.on{background:#B0006D;font-weight:700}
.ash-col{flex:1;min-width:0;display:flex;flex-direction:column}
.ash-bar{position:sticky;top:0;z-index:30;background:#fff;border-bottom:1px solid #EBDDE6;display:flex;align-items:center;gap:10px;padding:8px 14px}
.ash-burger{display:none;width:44px;height:44px;border-radius:12px;border:1px solid #E0CCD8;background:#fff;font-size:22px;cursor:pointer;color:#8A0053}
.ash-title{font-weight:700;font-size:17px;color:#8A0053;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34vw}
.ash-sw{position:relative;flex:1;max-width:560px;margin-left:auto}
.ash-sin{width:100%;min-height:44px;border-radius:12px;border:1px solid #E0CCD8;padding:0 12px 0 40px;font:inherit;font-size:16px;color:#2A1E27;background:#FBF7FA}
.ash-sin:focus{outline:2px solid #B0006D;background:#fff}
.ash-sic{position:absolute;left:12px;top:50%;transform:translateY(-50%);pointer-events:none}
.ash-res{position:absolute;left:0;right:0;top:50px;background:#fff;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);max-height:70vh;overflow:auto;padding:6px;border:1px solid #EBDDE6}
.ash-ri{display:block;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:10px;background:transparent;font:inherit;cursor:pointer;color:#2A1E27}
.ash-ri:hover,.ash-ri.on{background:#FCEFF7}
.ash-ri b{display:block}.ash-ri small{color:#6B5863;line-height:1.4;display:block}
.ash-none{padding:14px;color:#6B5863}
.ash-btn{min-height:42px;padding:0 14px;border-radius:10px;border:1px solid #E0CCD8;background:#fff;color:#2A1E27;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none;white-space:nowrap}
.ash-pb{min-height:44px;padding:0 16px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer;display:inline-flex;align-items:center}
.ash-pb.q{background:#fff;color:#8A0053;border:1.5px solid #B0006D}
.ash-main{flex:1;min-width:0}
.ash-home{max-width:1100px;margin:0 auto;padding:16px}
.ash-home h2{margin:20px 0 10px;font-size:19px}
.ash-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.ash-st{display:block;text-align:left;width:100%;background:#fff;border-radius:16px;padding:14px;border:1px solid transparent;box-shadow:0 2px 10px rgba(61,10,42,.06);font:inherit;cursor:pointer;color:inherit}
.ash-st:hover{border-color:#D79BBD}
.ash-st .n{font-size:28px;font-weight:700;color:#8A0053;line-height:1.1}.ash-st .l{font-size:14px;color:#4A3A44;margin-top:2px}.ash-st .s{font-size:12.5px;color:#6B5863;margin-top:2px}
.ash-card{background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.ash-two{display:grid;grid-template-columns:1fr;gap:14px}
@media (min-width:900px){.ash-two{grid-template-columns:1fr 1fr}}
.ash-li{display:flex;width:100%;align-items:center;gap:8px;padding:10px 4px;border:0;border-bottom:1px solid #F1E6ED;background:transparent;font:inherit;text-align:left;cursor:pointer;color:inherit}
.ash-li:last-child{border-bottom:0}.ash-li:hover{color:#B0006D}
.ash-tag{flex:0 0 auto;font-size:12px;font-weight:700;background:#FCEFF7;color:#8A0053;border-radius:999px;padding:2px 10px}
.ash-tt{flex:1;min-width:0;overflow-wrap:anywhere}.ash-dt{font-size:12.5px;color:#6B5863;flex:0 0 auto}
.ash-mut{color:#6B5863;font-size:14px;margin:0}
.ash-quick{display:flex;gap:8px;flex-wrap:wrap}
.ash-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.ash-tile{display:block;text-align:left;background:#fff;border-radius:14px;padding:12px 14px;border:1px solid #EBDDE6;font:inherit;cursor:pointer;color:inherit}
.ash-tile:hover{border-color:#B0006D;box-shadow:0 4px 14px rgba(138,0,83,.12)}
.ash-tile b{display:block;font-size:16px;margin-bottom:2px;color:#8A0053}.ash-tile span{font-size:13.5px;color:#4A3A44;line-height:1.45}
.ash-gh{margin:16px 0 8px;font-size:17px}
.ash-embed .top{display:none!important}
.ash-embed .ad,.ash-embed .ma,.ash-embed .sa,.ash-embed .dm{min-height:0!important;background:transparent!important;padding-bottom:30px}
.ash-embed .ctn,.ash-embed .c{max-width:1100px}
.ash-login{max-width:420px;margin:0 auto;padding:60px 16px;width:100%}
.ash-in{width:100%;min-height:44px;border:1px solid #E0CCD8;border-radius:12px;padding:0 12px;font:inherit;font-size:16px}
.ash-f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;margin-bottom:12px}
.ash-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:22px;background:#B3261E;color:#fff;padding:12px 18px;border-radius:12px;z-index:90;max-width:90vw}
.ash-ov{display:none}
@media (max-width:959px){
  .ash-side{position:fixed;left:0;top:0;bottom:0;transform:translateX(-102%);transition:transform .22s;box-shadow:none;width:min(300px,86vw)}
  .ash-side.open{transform:none;box-shadow:0 0 40px rgba(0,0,0,.4)}
  .ash-ov.open{display:block;position:fixed;inset:0;background:rgba(42,10,30,.5);z-index:35}
  .ash-burger{display:inline-flex;align-items:center;justify-content:center}
  .ash-title{display:none}
  .ash-btn.hide-m{display:none}
}
`;

const pathOf = (it: AdminItem) => it.href.split("#")[0];
const subOf = (it: AdminItem) => it.href.split("#")[1] || "";

function Embedded({ item }: { item: AdminItem }) {
  switch (pathOf(item)) {
    case "/admin/content": return <AdminApp />;
    case "/admin/mcq": return <McqAdmin />;
    case "/admin/ads": return <AdsAdmin />;
    case "/admin/site": return <SiteAdmin />;
    case "/admin/demos": return <DemosAdmin />;
    case "/admin/result-check": return <RcAdmin />;
    default: return null;
  }
}

export default function AdminDashboard() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [stats, setStats] = useState<Stat[] | null>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [recents, setRecents] = useState<Recent[]>([]);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [sel, setSel] = useState(0);
  const [view, setView] = useState<string>("home");
  const [menu, setMenu] = useState(false);
  const inRef = useRef<HTMLInputElement>(null);

  const say = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(""), 3500); }, []);
  const logout = useCallback((m = "") => { try { localStorage.removeItem("bnj_token"); } catch {} setToken(""); setStats(null); setView("home"); if (m) say(m); }, [say]);
  useEffect(() => { try { const t = localStorage.getItem("bnj_token"); if (t) setToken(t); } catch {} }, []);

  // URL: /admin?s=<id>#<সাব-ট্যাব>। ভেতরের পেজগুলো কেবল #সাব-ট্যাব পড়ে।
  const readUrl = useCallback(() => {
    const id = new URLSearchParams(location.search).get("s");
    setView(id && ITEMS.some((i) => i.id === id) ? id : "home");
  }, []);
  useEffect(() => { readUrl(); window.addEventListener("popstate", readUrl); return () => window.removeEventListener("popstate", readUrl); }, [readUrl]);

  const go = useCallback((target: string) => {
    const it = ITEMS.find((i) => i.id === target || i.href === target);
    setMenu(false); setQ(""); setFocus(false);
    if (!it) { history.pushState(null, "", "/admin"); setView("home"); window.scrollTo(0, 0); return; }
    history.pushState(null, "", `/admin?s=${it.id}${subOf(it) ? "#" + subOf(it) : ""}`); // কম্পোনেন্ট মাউন্টের আগেই হ্যাশ সেট
    setView(it.id); window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)) { e.preventDefault(); inRef.current?.focus(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);

  const load = useCallback(async () => {
    if (!token) return;
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
    const c = (t: string, f = "") => count(t, f, token);
    try {
      const [jobs, jobsPub, jobsDraft, jobsExpired, results, resDraft, news, newsDraft, arts, artsDraft, bank, exams, attempts, adsOn, demos, demosDraft] = await Promise.all([
        c("jobs"), c("jobs", "is_published=eq.true"), c("jobs", "is_published=eq.false"), c("jobs", `is_published=eq.true&deadline=lt.${today}`),
        c("results"), c("results", "is_published=eq.false"), c("news"), c("news", "is_published=eq.false"), c("articles"), c("articles", "is_published=eq.false"),
        c("question_bank"), c("exams"), c("exam_attempts"), c("ads", "is_active=eq.true"), c("cv_demos"), c("cv_demos", "is_published=eq.false"),
      ]);
      setStats([
        { key: "jobs", label: "মোট চাকরি", value: jobs, sub: jobsPub != null ? `পাবলিশড: ${bn(jobsPub)}` : undefined, href: "jobs", icon: "💼" },
        { key: "results", label: "রেজাল্ট", value: results, href: "results", icon: "🏆" },
        { key: "news", label: "নিউজ", value: news, href: "news", icon: "📰" },
        { key: "articles", label: "আর্টিকেল", value: arts, href: "articles", icon: "✍️" },
        { key: "bank", label: "প্রশ্নব্যাংকে প্রশ্ন", value: bank, href: "bank", icon: "❓" },
        { key: "exams", label: "পরীক্ষা", value: exams, href: "exams", icon: "📝" },
        { key: "attempts", label: "পরীক্ষায় অংশগ্রহণ", value: attempts, href: "mcqresults", icon: "🎯" },
        { key: "ads", label: "সক্রিয় বিজ্ঞাপন", value: adsOn, href: "ads", icon: "📣" },
        { key: "demos", label: "ডেমো (গ্যালারি)", value: demos, sub: demosDraft ? `Draft: ${bn(demosDraft)}` : undefined, href: "demos", icon: "🖼️" },
      ]);
      const p: Pending[] = [];
      if (jobsDraft) p.push({ text: `${bn(jobsDraft)}টি চাকরি Draft অবস্থায় আছে (পাবলিশ হয়নি)`, href: "jobs" });
      if (jobsExpired) p.push({ text: `${bn(jobsExpired)}টি পাবলিশড চাকরির আবেদনের শেষ তারিখ পেরিয়ে গেছে`, href: "jobs" });
      if (resDraft) p.push({ text: `${bn(resDraft)}টি রেজাল্ট Draft`, href: "results" });
      if (newsDraft) p.push({ text: `${bn(newsDraft)}টি নিউজ Draft`, href: "news" });
      if (artsDraft) p.push({ text: `${bn(artsDraft)}টি আর্টিকেল Draft`, href: "articles" });
      if (demosDraft) p.push({ text: `${bn(demosDraft)}টি ডেমো Draft`, href: "demos" });
      setPending(p);
      const rec = (await Promise.all([
        recent("jobs", "চাকরি", "jobs", token), recent("results", "রেজাল্ট", "results", token),
        recent("news", "নিউজ", "news", token), recent("articles", "আর্টিকেল", "articles", token), recent("cv_demos", "ডেমো", "demos", token),
      ])).flat().filter((x) => x.at).sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 8);
      setRecents(rec);
    } catch (e: any) {
      if (e?.message === "401") logout("সেশন শেষ। আবার লগইন করুন।");
    }
  }, [token, logout]);
  useEffect(() => { if (view === "home") load(); }, [load, view]);

  async function login() {
    setBusy(true);
    try {
      const r = await fetch(`${sbUrl}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: sbKey, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
      const d = await r.json();
      if (!r.ok || !d.access_token) throw new Error();
      try { localStorage.setItem("bnj_token", d.access_token); } catch {}
      setToken(d.access_token); setPw("");
    } catch { say("ইমেইল বা পাসওয়ার্ড ঠিক নয়।"); }
    setBusy(false);
  }

  const results = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    const words = k.split(/\s+/);
    return ITEMS.map((it) => {
      const hay = `${it.title} ${it.desc} ${it.kw} ${GROUPS.find((g) => g.key === it.group)?.label ?? ""}`.toLowerCase();
      return { it, score: words.every((w) => hay.includes(w)) ? (it.title.toLowerCase().includes(k) ? 2 : 1) : 0 };
    }).filter((x) => x.score).sort((a, b) => b.score - a.score).map((x) => x.it);
  }, [q]);
  useEffect(() => setSel(0), [q]);

  if (!token) {
    return (
      <div className="ash" style={{ display: "block" }}><style>{CSS}</style>
        <div className="ash-login"><div className="ash-card">
          <div className="ash-brand" style={{ color: "#8A0053", padding: "0 0 10px" }}><span className="ash-dot" style={{ color: "#fff" }}>B</span>অ্যাডমিন ড্যাশবোর্ড</div>
          <label className="ash-f">ইমেইল<input className="ash-in" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
          <label className="ash-f">পাসওয়ার্ড<input className="ash-in" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" onKeyDown={(e) => e.key === "Enter" && login()} /></label>
          <button className="ash-pb" style={{ width: "100%", justifyContent: "center" }} disabled={busy} onClick={login}>{busy ? "অপেক্ষা করুন…" : "লগইন"}</button>
        </div></div>
        {toast && <div className="ash-toast">{toast}</div>}
      </div>
    );
  }

  const cur = ITEMS.find((i) => i.id === view);
  return (
    <div className="ash"><style>{CSS}</style>
      <div className={"ash-ov" + (menu ? " open" : "")} onClick={() => setMenu(false)} />
      <aside className={"ash-side" + (menu ? " open" : "")} aria-label="অ্যাডমিন মেনু">
        <div className="ash-brand"><span className="ash-dot">B</span>অ্যাডমিন প্যানেল</div>
        <button className={"ash-nav" + (view === "home" ? " on" : "")} onClick={() => go("home")}>🏠 ড্যাশবোর্ড (সারসংক্ষেপ)</button>
        {GROUPS.map((g) => (
          <div key={g.key}>
            <div className="ash-gl">{g.icon} {g.label}</div>
            {ITEMS.filter((i) => i.group === g.key).map((i) => <button key={i.id} className={"ash-nav" + (view === i.id ? " on" : "")} onClick={() => go(i.id)}>{i.title}</button>)}
          </div>
        ))}
      </aside>

      <div className="ash-col">
        <div className="ash-bar">
          <button className="ash-burger" aria-label="মেনু" onClick={() => setMenu(true)}>☰</button>
          <span className="ash-title">{cur ? cur.title : "ড্যাশবোর্ড"}</span>
          <div className="ash-sw">
            <svg className="ash-sic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8A0053" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <input ref={inRef} className="ash-sin" type="search" placeholder="খুঁজুন: Job, MCQ, CV, Banner…" value={q} aria-label="অ্যাডমিন ফাংশন সার্চ"
              onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                else if (e.key === "Enter" && results[sel]) go(results[sel].id);
                else if (e.key === "Escape") { setQ(""); inRef.current?.blur(); }
              }} />
            {focus && q.trim() && (
              <div className="ash-res" role="listbox">
                {results.length === 0 && <div className="ash-none">কিছু পাওয়া যায়নি। অন্য শব্দ চেষ্টা করুন।</div>}
                {results.map((r, i) => (
                  <button key={r.id} type="button" className={"ash-ri" + (i === sel ? " on" : "")} role="option" aria-selected={i === sel} onMouseDown={(e) => { e.preventDefault(); go(r.id); }}>
                    <b>{r.title}</b><small>{GROUPS.find((g) => g.key === r.group)?.label} — {r.desc}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <a className="ash-btn hide-m" href="/" target="_blank" rel="noopener noreferrer">সাইট দেখুন</a>
          <button className="ash-btn" onClick={() => logout()}>লগআউট</button>
        </div>

        <main className="ash-main">
          {cur ? (
            <div className="ash-embed"><Embedded key={cur.id} item={cur} /></div>
          ) : (
            <div className="ash-home">
              <h2 style={{ marginTop: 6 }}>সংক্ষিপ্ত চিত্র</h2>
              {!stats && <p className="ash-mut">লোড হচ্ছে…</p>}
              {stats && <div className="ash-stats">{stats.map((s) => (
                <button key={s.key} className="ash-st" onClick={() => go(s.href)}><div className="n">{s.icon} {bn(s.value)}</div><div className="l">{s.label}</div>{s.sub && <div className="s">{s.sub}</div>}</button>
              ))}</div>}
              {stats && stats.some((s) => s.value == null) && <p className="ash-mut" style={{ marginTop: 8 }}>“—” মানে ওই তথ্য আনা যায়নি (টেবিল তৈরি হয়নি বা অনুমতি নেই)।</p>}
              <div className="ash-two">
                <div>
                  <h2>দ্রুত কাজ</h2>
                  <div className="ash-card ash-quick">
                    <button className="ash-pb" onClick={() => go("jobs")}>+ চাকরি</button>
                    <button className="ash-pb q" onClick={() => go("exams")}>পরীক্ষা</button>
                    <button className="ash-pb q" onClick={() => go("demos")}>ডেমো আপলোড</button>
                    <button className="ash-pb q" onClick={() => go("ads")}>বিজ্ঞাপন</button>
                    <button className="ash-pb q" onClick={() => go("announce")}>ঘোষণা বার</button>
                  </div>
                  <h2>অপেক্ষমান কাজ</h2>
                  <div className="ash-card">
                    {stats && pending.length === 0 && <p className="ash-mut">এই মুহূর্তে কোনো অপেক্ষমান কাজ নেই।</p>}
                    {pending.map((p) => <button key={p.text} className="ash-li" onClick={() => go(p.href)}><span className="ash-tt">{p.text}</span><span>›</span></button>)}
                  </div>
                </div>
                <div>
                  <h2>সাম্প্রতিক কার্যকলাপ</h2>
                  <div className="ash-card">
                    {stats && recents.length === 0 && <p className="ash-mut">এখনো কিছু যোগ করা হয়নি।</p>}
                    {recents.map((r) => <button key={r.id} className="ash-li" onClick={() => go(r.href)}><span className="ash-tag">{r.kind}</span><span className="ash-tt">{r.title}</span><span className="ash-dt">{new Date(r.at).toLocaleDateString("bn-BD", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}</span></button>)}
                  </div>
                </div>
              </div>
              <h2>সব ম্যানেজমেন্ট অপশন</h2>
              {GROUPS.map((g) => (
                <section key={g.key}>
                  <h3 className="ash-gh">{g.icon} {g.label}</h3>
                  <div className="ash-tiles">{ITEMS.filter((i) => i.group === g.key).map((i) => <button key={i.id} className="ash-tile" onClick={() => go(i.id)}><b>{i.title}</b><span>{i.desc}</span></button>)}</div>
                </section>
              ))}
            </div>
          )}
        </main>
      </div>
      {toast && <div className="ash-toast">{toast}</div>}
    </div>
  );
}
