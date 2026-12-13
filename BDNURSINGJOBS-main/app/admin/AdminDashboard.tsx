"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";
import { GROUPS, ITEMS } from "./registry";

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

const CSS = `
.ad *{box-sizing:border-box}
.ad{font-family:'SolaimanLipi',sans-serif;background:#F6F1F5;min-height:100vh;color:#2A1E27;padding-bottom:60px}
.ad .top{background:#4A0029;color:#fff;position:sticky;top:0;z-index:20}
.ad .top .in{max-width:1180px;margin:0 auto;padding:8px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.ad .brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;margin-right:auto}
.ad .dot{width:34px;height:34px;border-radius:10px;background:#B0006D;display:inline-flex;align-items:center;justify-content:center}
.ad .c{max-width:1180px;margin:0 auto;padding:16px}
.ad .gb{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #7A2D5B;background:transparent;color:#fff;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}
.ad .searchw{position:relative;flex:1 1 100%;order:3}
@media (min-width:820px){.ad .searchw{flex:0 1 460px;order:0}}
.ad .sin{width:100%;min-height:46px;border-radius:14px;border:0;padding:0 14px 0 42px;font:inherit;font-size:16px;color:#2A1E27;background:#fff}
.ad .sin:focus{outline:2px solid #FFD23F}
.ad .sico{position:absolute;left:13px;top:50%;transform:translateY(-50%);pointer-events:none}
.ad .res{position:absolute;left:0;right:0;top:52px;background:#fff;color:#2A1E27;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.28);max-height:70vh;overflow:auto;padding:6px}
.ad .res a{display:block;padding:10px 12px;border-radius:10px;color:inherit;text-decoration:none}
.ad .res a:hover,.ad .res a.on{background:#FCEFF7}
.ad .res b{display:block}.ad .res small{color:#6B5863}
.ad .res .none{padding:14px;color:#6B5863}
.ad h2{margin:22px 0 10px;font-size:19px}
.ad .stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.ad .st{display:block;background:#fff;border-radius:16px;padding:14px;text-decoration:none;color:inherit;box-shadow:0 2px 10px rgba(61,10,42,.06);border:1px solid transparent}
.ad .st:hover{border-color:#D79BBD}
.ad .st .n{font-size:28px;font-weight:700;color:#8A0053;line-height:1.1}
.ad .st .l{font-size:14px;color:#4A3A44;margin-top:2px}.ad .st .s{font-size:12.5px;color:#6B5863;margin-top:2px}
.ad .card{background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.ad .two{display:grid;grid-template-columns:1fr;gap:14px}
@media (min-width:820px){.ad .two{grid-template-columns:1fr 1fr}}
.ad ul{list-style:none;margin:0;padding:0}
.ad li a{display:flex;align-items:center;gap:8px;padding:10px 4px;border-bottom:1px solid #F1E6ED;color:inherit;text-decoration:none}
.ad li:last-child a{border-bottom:0}.ad li a:hover{color:#B0006D}
.ad .tag{flex:0 0 auto;font-size:12px;font-weight:700;background:#FCEFF7;color:#8A0053;border-radius:999px;padding:2px 10px}
.ad .tt{flex:1;min-width:0;overflow-wrap:anywhere}.ad .dt{font-size:12.5px;color:#6B5863;flex:0 0 auto}
.ad .mut{color:#6B5863;font-size:14px;margin:0}
.ad .grp{margin-top:10px}
.ad .grp h3{margin:0 0 8px;font-size:17px;display:flex;align-items:center;gap:8px}
.ad .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.ad .tile{display:block;background:#fff;border-radius:14px;padding:12px 14px;text-decoration:none;color:inherit;border:1px solid #EBDDE6}
.ad .tile:hover{border-color:#B0006D;box-shadow:0 4px 14px rgba(138,0,83,.12)}
.ad .tile b{display:block;font-size:16px;margin-bottom:2px;color:#8A0053}.ad .tile span{font-size:13.5px;color:#4A3A44;line-height:1.45}
.ad .quick{display:flex;gap:8px;flex-wrap:wrap}
.ad .pb{min-height:44px;padding:0 16px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}
.ad .qb{background:#fff;color:#8A0053;border:1.5px solid #B0006D}
.ad .inp{width:100%;min-height:44px;border:1px solid #E0CCD8;border-radius:12px;padding:0 12px;font:inherit;font-size:16px}
.ad label.f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;margin-bottom:12px}
.ad .login{max-width:420px;margin:0 auto;padding:60px 16px}
.ad .toast{position:fixed;left:50%;transform:translateX(-50%);bottom:22px;background:#B3261E;color:#fff;padding:12px 18px;border-radius:12px;z-index:60;max-width:90vw}
`;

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
  const inRef = useRef<HTMLInputElement>(null);

  const say = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(""), 3500); }, []);
  const logout = useCallback((m = "") => { try { localStorage.removeItem("bnj_token"); } catch {} setToken(""); setStats(null); if (m) say(m); }, [say]);
  useEffect(() => { try { const t = localStorage.getItem("bnj_token"); if (t) setToken(t); } catch {} }, []);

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
        { key: "jobs", label: "মোট চাকরি", value: jobs, sub: jobsPub != null ? `পাবলিশড: ${bn(jobsPub)}` : undefined, href: "/admin/content#jobs", icon: "💼" },
        { key: "results", label: "রেজাল্ট", value: results, href: "/admin/content#results", icon: "🏆" },
        { key: "news", label: "নিউজ", value: news, href: "/admin/content#news", icon: "📰" },
        { key: "articles", label: "আর্টিকেল", value: arts, href: "/admin/content#articles", icon: "✍️" },
        { key: "bank", label: "প্রশ্নব্যাংকে প্রশ্ন", value: bank, href: "/admin/mcq#bank", icon: "❓" },
        { key: "exams", label: "পরীক্ষা", value: exams, href: "/admin/mcq#exams", icon: "📝" },
        { key: "attempts", label: "পরীক্ষায় অংশগ্রহণ", value: attempts, href: "/admin/mcq#results", icon: "🎯" },
        { key: "ads", label: "সক্রিয় বিজ্ঞাপন", value: adsOn, href: "/admin/ads#ads", icon: "📣" },
        { key: "demos", label: "ডেমো (গ্যালারি)", value: demos, sub: demosDraft ? `Draft: ${bn(demosDraft)}` : undefined, href: "/admin/demos", icon: "🖼️" },
      ]);
      const p: Pending[] = [];
      if (jobsDraft) p.push({ text: `${bn(jobsDraft)}টি চাকরি Draft অবস্থায় আছে (পাবলিশ হয়নি)`, href: "/admin/content#jobs" });
      if (jobsExpired) p.push({ text: `${bn(jobsExpired)}টি পাবলিশড চাকরির আবেদনের শেষ তারিখ পেরিয়ে গেছে`, href: "/admin/content#jobs" });
      if (resDraft) p.push({ text: `${bn(resDraft)}টি রেজাল্ট Draft`, href: "/admin/content#results" });
      if (newsDraft) p.push({ text: `${bn(newsDraft)}টি নিউজ Draft`, href: "/admin/content#news" });
      if (artsDraft) p.push({ text: `${bn(artsDraft)}টি আর্টিকেল Draft`, href: "/admin/content#articles" });
      if (demosDraft) p.push({ text: `${bn(demosDraft)}টি ডেমো Draft`, href: "/admin/demos" });
      setPending(p);
      const rec = (await Promise.all([
        recent("jobs", "চাকরি", "/admin/content#jobs", token), recent("results", "রেজাল্ট", "/admin/content#results", token),
        recent("news", "নিউজ", "/admin/content#news", token), recent("articles", "আর্টিকেল", "/admin/content#articles", token),
        recent("cv_demos", "ডেমো", "/admin/demos", token),
      ])).flat().filter((x) => x.at).sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 8);
      setRecents(rec);
    } catch (e: any) {
      if (e?.message === "401") logout("সেশন শেষ। আবার লগইন করুন।");
    }
  }, [token, logout]);
  useEffect(() => { load(); }, [load]);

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
      const score = words.every((w) => hay.includes(w)) ? (it.title.toLowerCase().includes(k) ? 2 : 1) : 0;
      return { it, score };
    }).filter((x) => x.score).sort((a, b) => b.score - a.score).map((x) => x.it);
  }, [q]);
  useEffect(() => setSel(0), [q]);

  const open = (href: string) => { window.location.href = href; };

  if (!token) {
    return (
      <div className="ad"><style>{CSS}</style>
        <div className="top"><div className="in"><div className="brand"><span className="dot">B</span>অ্যাডমিন ড্যাশবোর্ড</div></div></div>
        <div className="login"><div className="card">
          <h2 style={{ marginTop: 0 }}>অ্যাডমিন লগইন</h2>
          <label className="f">ইমেইল<input className="inp" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
          <label className="f">পাসওয়ার্ড<input className="inp" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" onKeyDown={(e) => e.key === "Enter" && login()} /></label>
          <button className="pb" style={{ width: "100%" }} disabled={busy} onClick={login}>{busy ? "অপেক্ষা করুন…" : "লগইন"}</button>
        </div></div>
        {toast && <div className="toast">{toast}</div>}
      </div>
    );
  }

  return (
    <div className="ad"><style>{CSS}</style>
      <div className="top"><div className="in">
        <div className="brand"><span className="dot">B</span>অ্যাডমিন ড্যাশবোর্ড</div>
        <div className="searchw">
          <svg className="sico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8A0053" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input ref={inRef} className="sin" type="search" placeholder="অ্যাডমিন ফাংশন খুঁজুন… (যেমন: Job, MCQ, CV, Banner)" value={q} aria-label="অ্যাডমিন ফাংশন সার্চ"
            onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              else if (e.key === "Enter" && results[sel]) open(results[sel].href);
              else if (e.key === "Escape") { setQ(""); inRef.current?.blur(); }
            }} />
          {focus && q.trim() && (
            <div className="res" role="listbox">
              {results.length === 0 && <div className="none">কিছু পাওয়া যায়নি। অন্য শব্দ চেষ্টা করুন।</div>}
              {results.map((r, i) => (
                <a key={r.id} href={r.href} className={i === sel ? "on" : ""} role="option" aria-selected={i === sel} onMouseDown={(e) => e.preventDefault()}>
                  <b>{r.title}</b><small>{GROUPS.find((g) => g.key === r.group)?.label} — {r.desc}</small>
                </a>
              ))}
            </div>
          )}
        </div>
        <a className="gb" href="/" target="_blank" rel="noopener noreferrer">সাইট দেখুন</a>
        <button className="gb" onClick={() => logout()}>লগআউট</button>
      </div></div>

      <div className="c">
        <h2 style={{ marginTop: 6 }}>সংক্ষিপ্ত চিত্র</h2>
        {!stats && <p className="mut">লোড হচ্ছে…</p>}
        {stats && (
          <div className="stats">
            {stats.map((s) => (
              <a key={s.key} className="st" href={s.href}>
                <div className="n">{s.icon} {bn(s.value)}</div><div className="l">{s.label}</div>{s.sub && <div className="s">{s.sub}</div>}
              </a>
            ))}
          </div>
        )}
        {stats && stats.some((s) => s.value == null) && <p className="mut" style={{ marginTop: 8 }}>“—” মানে ওই তথ্য আনা যায়নি (টেবিল তৈরি হয়নি বা অনুমতি নেই)। সংশ্লিষ্ট SQL চালানো হয়েছে কি না দেখুন।</p>}

        <div className="two">
          <div>
            <h2>দ্রুত কাজ</h2>
            <div className="card quick">
              <a className="pb" href="/admin/content#jobs">+ চাকরি</a>
              <a className="pb qb" href="/admin/mcq#exams">পরীক্ষা</a>
              <a className="pb qb" href="/admin/demos">ডেমো আপলোড</a>
              <a className="pb qb" href="/admin/ads#ads">বিজ্ঞাপন</a>
              <a className="pb qb" href="/admin/site#announcement">ঘোষণা বার</a>
            </div>
            <h2>অপেক্ষমান কাজ</h2>
            <div className="card">
              {stats && pending.length === 0 && <p className="mut">এই মুহূর্তে কোনো অপেক্ষমান কাজ নেই।</p>}
              <ul>{pending.map((p) => <li key={p.text}><a href={p.href}><span className="tt">{p.text}</span><span>›</span></a></li>)}</ul>
            </div>
          </div>
          <div>
            <h2>সাম্প্রতিক কার্যকলাপ</h2>
            <div className="card">
              {stats && recents.length === 0 && <p className="mut">এখনো কিছু যোগ করা হয়নি।</p>}
              <ul>{recents.map((r) => (
                <li key={r.id}><a href={r.href}><span className="tag">{r.kind}</span><span className="tt">{r.title}</span>
                  <span className="dt">{new Date(r.at).toLocaleDateString("bn-BD", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}</span></a></li>
              ))}</ul>
            </div>
          </div>
        </div>

        <h2>সব ম্যানেজমেন্ট অপশন</h2>
        {GROUPS.map((g) => (
          <section className="grp" key={g.key}>
            <h3><span>{g.icon}</span>{g.label}</h3>
            <div className="tiles">
              {ITEMS.filter((i) => i.group === g.key).map((i) => <a key={i.id} className="tile" href={i.href}><b>{i.title}</b><span>{i.desc}</span></a>)}
            </div>
          </section>
        ))}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
