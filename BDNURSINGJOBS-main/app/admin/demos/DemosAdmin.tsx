"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { sbUrl, sbKey } from "../../lib/supabase";
import { DEMO_CATEGORIES, catLabel } from "../../lib/demos";

const BUCKET = "cv-demos";
const IMG_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMG_MAX = 5 * 1024 * 1024;
const PDF_MAX = 10 * 1024 * 1024;

type D = {
  id: string; category: string; title: string; description: string | null;
  thumb_url: string | null; thumb_path: string | null; image_url: string | null; image_path: string | null;
  before_url: string | null; before_path: string | null; pdf_url: string | null; pdf_path: string | null;
  sort_order: number; is_published: boolean; created_at: string;
};
type Form = {
  id: string; isNew: boolean; title: string; category: string; description: string; sort_order: number; is_published: boolean;
  thumb: File | null; image: File | null; before: File | null; pdf: File | null; rmBefore: boolean; rmPdf: boolean; orig: D | null;
};

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); }));
const bn = (v: string | number) => String(v).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const clean = (s: string) => s.replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim();

async function api(path: string, token: string, init: RequestInit = {}) {
  const r = await fetch(`${sbUrl}/rest/v1/${path}`, { ...init, headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  const t = await r.text();
  if (!r.ok) { const e: any = new Error(t || String(r.status)); e.status = r.status; throw e; }
  return t ? JSON.parse(t) : null;
}
async function rmFiles(token: string, paths: (string | null | undefined)[]) {
  for (const p of paths) {
    if (!p) continue;
    try { await fetch(`${sbUrl}/storage/v1/object/${BUCKET}/${p.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE", headers: { apikey: sbKey, Authorization: `Bearer ${token}` } }); } catch {}
  }
}
// প্রগ্রেসসহ আপলোড। ফাইলের নাম কখনো ব্যবহার হয় না — র‍্যান্ডম নিরাপদ নাম তৈরি হয়।
function putFile(token: string, path: string, file: Blob, type: string, onP: (f: number) => void): Promise<boolean> {
  return new Promise((res) => {
    const x = new XMLHttpRequest();
    x.open("POST", `${sbUrl}/storage/v1/object/${BUCKET}/${path}`);
    x.setRequestHeader("apikey", sbKey); x.setRequestHeader("Authorization", `Bearer ${token}`);
    x.setRequestHeader("Content-Type", type); x.setRequestHeader("Cache-Control", "31536000");
    x.upload.onprogress = (e) => { if (e.lengthComputable) onP(e.loaded / e.total); };
    x.onload = () => res(x.status >= 200 && x.status < 300);
    x.onerror = () => res(false);
    x.send(file);
  });
}
const extOf = (t: string) => (t === "image/jpeg" ? "jpg" : t === "image/png" ? "png" : t === "image/webp" ? "webp" : "pdf");
const pubUrl = (p: string) => `${sbUrl}/storage/v1/object/public/${BUCKET}/${p}`;
const pathOf = (u?: string | null) => { const m = u?.split(`/object/public/${BUCKET}/`)[1]; return m ? decodeURIComponent(m) : null; };

// গ্যালারির গ্রিডের জন্য পূর্ণ ছবি থেকে হালকা (~480px, WEBP) থাম্বনেইল তৈরি
async function makeThumb(file: File): Promise<Blob | null> {
  try {
    const bmp = await createImageBitmap(file);
    const w = 480, h = Math.max(1, Math.round(bmp.height * (w / bmp.width)));
    const c = document.createElement("canvas"); c.width = Math.min(w, bmp.width); c.height = Math.round(h * (c.width / w));
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob((b) => r(b), "image/webp", 0.82));
  } catch { return null; }
}

function checkImg(f: File | null, say: (m: string, e?: boolean) => void) {
  if (!f) return true;
  if (!IMG_TYPES.includes(f.type)) { say("শুধু JPG, JPEG, PNG বা WEBP ছবি দিন।", true); return false; }
  if (f.size > IMG_MAX) { say(`ছবি ৫ MB-এর কম হতে হবে (এটি ${bn((f.size / 1048576).toFixed(1))} MB)।`, true); return false; }
  return true;
}

const blank = (): Form => ({ id: uid(), isNew: true, title: "", category: "cv_creation", description: "", sort_order: 0, is_published: true, thumb: null, image: null, before: null, pdf: null, rmBefore: false, rmPdf: false, orig: null });

const CSS = `
.dm *{box-sizing:border-box}
.dm{font-family:'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif;background:#F6F1F5;min-height:100vh;color:#2A1E27;padding-bottom:70px}
.dm .top{background:#4A0029;color:#fff;position:sticky;top:0;z-index:10}
.dm .top .in{max-width:1100px;margin:0 auto;padding:6px 16px;min-height:58px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.dm .top b{font-size:18px}
.dm .c{max-width:1100px;margin:0 auto;padding:16px}
.dm .card{background:#fff;border-radius:16px;padding:16px;margin-bottom:14px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.dm h2{margin:0 0 8px;font-size:20px}
.dm .mut{color:#6B5863;font-size:14px;margin:0 0 10px;line-height:1.5}
.dm .inp{width:100%;min-height:44px;border:1px solid #E0CCD8;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff;color:#2A1E27}
.dm textarea.inp{padding:10px 12px;min-height:80px;resize:vertical}
.dm .inp:focus{outline:2px solid #B0006D;outline-offset:1px}
.dm label.f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;margin-bottom:12px}
.dm label.f small{font-weight:400;color:#6B5863}
.dm .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
@media (max-width:720px){.dm .g2{grid-template-columns:1fr}}
.dm .pb{min-height:44px;padding:0 18px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.dm .pb:disabled{opacity:.55}
.dm .gb{min-height:38px;padding:0 12px;border-radius:10px;border:1px solid #E0CCD8;background:#fff;color:#2A1E27;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.dm .gb.dg{color:#B3261E;border-color:#F0C4C0}.dm .gb.dk{background:transparent;color:#fff;border-color:#7A2D5B}
.dm .gb:disabled{opacity:.4}
.dm .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.dm .bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.dm .bar .inp{flex:1 1 200px}.dm .bar select.inp{flex:0 1 220px}
.dm .item{border-bottom:1px solid #F1E6ED;padding:12px 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.dm .item:last-child{border-bottom:0}
.dm .th{width:64px;height:84px;border-radius:8px;object-fit:cover;object-position:top;background:#F6F1F5;border:1px solid #EBDDE6;flex:0 0 auto}
.dm .m{flex:1 1 220px;min-width:0}.dm .m b{display:block;font-size:16px;overflow-wrap:anywhere}
.dm .bd{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:700;margin:3px 6px 0 0}
.dm .bd.on{background:#E3F6E8;color:#14703A}.dm .bd.off{background:#EEE9EC;color:#5B4A55}.dm .bd.cat{background:#FCEFF7;color:#8A0053}
.dm .pv{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
.dm .pv img{width:90px;height:120px;object-fit:cover;object-position:top;border-radius:8px;border:1px solid #EBDDE6;background:#F6F1F5}
.dm .prog{height:8px;background:#F0E3EB;border-radius:99px;overflow:hidden;margin-top:10px}.dm .prog i{display:block;height:100%;background:#B0006D;transition:width .15s}
.dm .toast{position:fixed;left:50%;transform:translateX(-50%);bottom:22px;background:#2A1E27;color:#fff;padding:12px 18px;border-radius:12px;z-index:60;max-width:90vw}
.dm .toast.err{background:#B3261E}
.dm .ov{position:fixed;inset:0;background:rgba(42,10,30,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px}
.dm .ov .card{max-width:420px;width:100%;margin:0}
.dm .login{max-width:420px;margin:0 auto;padding:60px 16px}
`;

export default function DemosAdmin() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [rows, setRows] = useState<D[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState("");
  const [prog, setProg] = useState(0);
  const [del, setDel] = useState<D | null>(null);
  const [toast, setToast] = useState<{ m: string; e: boolean } | null>(null);

  const say = useCallback((m: string, e = false) => { setToast({ m, e }); setTimeout(() => setToast(null), 3500); }, []);
  const logout = useCallback((m = "") => { try { localStorage.removeItem("bnj_token"); } catch {} setToken(""); setLoaded(false); if (m) say(m, true); }, [say]);
  useEffect(() => { try { const t = localStorage.getItem("bnj_token"); if (t) setToken(t); } catch {} }, []);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setRows(await api("cv_demos?select=*&order=category.asc,sort_order.asc,created_at.desc&limit=2000", token));
      setLoaded(true);
    } catch (e: any) {
      if (e?.status === 401 || /JWT|expired/i.test(String(e?.message))) logout("সেশন শেষ। আবার লগইন করুন।");
      else say("ডেটা আনা যায়নি। supabase/cv_demos.sql চালানো হয়েছে কি না দেখুন।", true);
    }
  }, [token, logout, say]);
  useEffect(() => { load(); }, [load]);

  async function login() {
    setBusy("login");
    try {
      const r = await fetch(`${sbUrl}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: sbKey, "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw }) });
      const d = await r.json();
      if (!r.ok || !d.access_token) throw new Error();
      try { localStorage.setItem("bnj_token", d.access_token); } catch {}
      setToken(d.access_token); setPw("");
    } catch { say("ইমেইল বা পাসওয়ার্ড ঠিক নয়।", true); }
    setBusy("");
  }

  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return rows.filter((r) => (cat === "all" || r.category === cat) && (!k || r.title.toLowerCase().includes(k) || (r.description || "").toLowerCase().includes(k)));
  }, [rows, q, cat]);
  const counts = useMemo(() => Object.fromEntries(DEMO_CATEGORIES.map((c) => [c.key, rows.filter((r) => r.category === c.key).length])), [rows]);

  function edit(d: D) {
    setForm({ id: d.id, isNew: false, title: d.title, category: d.category, description: d.description || "", sort_order: d.sort_order, is_published: d.is_published, thumb: null, image: null, before: null, pdf: null, rmBefore: false, rmPdf: false, orig: d });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function add() {
    const f = blank(); if (cat !== "all") f.category = cat;
    const mx = rows.filter((r) => r.category === f.category).reduce((m, r) => Math.max(m, r.sort_order), 0);
    f.sort_order = mx + 10; setForm(f); window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save() {
    if (!form) return;
    const title = clean(form.title).slice(0, 160);
    const description = clean(form.description).slice(0, 600);
    if (!title) return say("ডেমোর শিরোনাম লিখুন।", true);
    if (!checkImg(form.thumb, say) || !checkImg(form.image, say) || !checkImg(form.before, say)) return;
    if (form.pdf && (form.pdf.type !== "application/pdf" || form.pdf.size > PDF_MAX)) return say("PDF ফাইল হতে হবে এবং ১০ MB-এর কম।", true);
    const o = form.orig;
    const willHaveMedia = form.thumb || form.image || form.pdf || o?.thumb_url || o?.image_url || (o?.pdf_url && !form.rmPdf);
    if (!willHaveMedia) return say("কমপক্ষে একটি ছবি বা PDF দিন।", true);

    setBusy("save"); setProg(0);
    const fresh: string[] = [];
    const old: (string | null | undefined)[] = [];
    const patch: Record<string, any> = { title, category: form.category, description: description || null, sort_order: Math.round(Number(form.sort_order) || 0), is_published: form.is_published, updated_at: new Date().toISOString() };
    try {
      const jobs: { key: "image" | "thumb" | "before" | "pdf"; blob: Blob; type: string }[] = [];
      if (form.image) jobs.push({ key: "image", blob: form.image, type: form.image.type });
      if (form.thumb) jobs.push({ key: "thumb", blob: form.thumb, type: form.thumb.type });
      else if (form.image) { const t = await makeThumb(form.image); jobs.push(t ? { key: "thumb", blob: t, type: "image/webp" } : { key: "thumb", blob: form.image, type: form.image.type }); }
      if (form.before) jobs.push({ key: "before", blob: form.before, type: form.before.type });
      if (form.pdf) jobs.push({ key: "pdf", blob: form.pdf, type: "application/pdf" });
      const total = jobs.reduce((s, j) => s + j.blob.size, 0) || 1; let done = 0;
      for (const j of jobs) {
        const path = `${form.category}/${form.id}/${j.key}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extOf(j.type)}`;
        const ok = await putFile(token, path, j.blob, j.type, (f) => setProg(Math.round(((done + f * j.blob.size) / total) * 100)));
        if (!ok) throw new Error("upload");
        done += j.blob.size; fresh.push(path);
        patch[`${j.key}_url`] = pubUrl(path); patch[`${j.key}_path`] = path;
        if (o) old.push(j.key === "image" ? o.image_path || pathOf(o.image_url) : j.key === "thumb" ? o.thumb_path || pathOf(o.thumb_url) : j.key === "before" ? o.before_path || pathOf(o.before_url) : o.pdf_path || pathOf(o.pdf_url));
      }
      if (o && form.rmBefore && !form.before) { patch.before_url = null; patch.before_path = null; old.push(o.before_path || pathOf(o.before_url)); }
      if (o && form.rmPdf && !form.pdf) { patch.pdf_url = null; patch.pdf_path = null; old.push(o.pdf_path || pathOf(o.pdf_url)); }
      if (form.isNew) await api("cv_demos", token, { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ id: form.id, ...patch }) });
      else await api(`cv_demos?id=eq.${form.id}`, token, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(patch) });
      await rmFiles(token, old); // DB সফল হওয়ার পরেই পুরোনো ফাইল মোছা — স্টোরেজ ও ডাটাবেস মিলে থাকে
      setForm(null); say(form.isNew ? "ডেমো যোগ হয়েছে।" : "ডেমো আপডেট হয়েছে।"); await load();
    } catch (e: any) {
      await rmFiles(token, fresh); // ব্যর্থ হলে নতুন আপলোড করা ফাইল ফেরত মুছে ফেলা
      if (e?.status === 401) logout("সেশন শেষ। আবার লগইন করুন।");
      else say(e?.message === "upload" ? "ফাইল আপলোড হয়নি। ইন্টারনেট বা SQL (cv_demos.sql) দেখুন।" : "সেভ হয়নি। আবার চেষ্টা করুন।", true);
    }
    setBusy(""); setProg(0);
  }

  async function toggle(d: D) {
    setBusy(d.id);
    try { await api(`cv_demos?id=eq.${d.id}`, token, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ is_published: !d.is_published, updated_at: new Date().toISOString() }) }); await load(); say(d.is_published ? "আনপাবলিশ করা হয়েছে (Draft)।" : "পাবলিশ হয়েছে।"); }
    catch { say("পরিবর্তন হয়নি।", true); }
    setBusy("");
  }

  async function move(d: D, dir: -1 | 1) {
    const list = rows.filter((r) => r.category === d.category).sort((a, b) => a.sort_order - b.sort_order || +new Date(b.created_at) - +new Date(a.created_at));
    const i = list.findIndex((r) => r.id === d.id), j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    setBusy(d.id);
    try {
      for (let k = 0; k < list.length; k++) if (list[k].sort_order !== (k + 1) * 10) await api(`cv_demos?id=eq.${list[k].id}`, token, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ sort_order: (k + 1) * 10 }) });
      await load();
    } catch { say("ক্রম বদলানো যায়নি।", true); }
    setBusy("");
  }

  async function remove() {
    if (!del) return; const d = del; setBusy(d.id);
    try {
      await api(`cv_demos?id=eq.${d.id}`, token, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      await rmFiles(token, [d.thumb_path || pathOf(d.thumb_url), d.image_path || pathOf(d.image_url), d.before_path || pathOf(d.before_url), d.pdf_path || pathOf(d.pdf_url)]);
      setDel(null); say("ডেমো মুছে ফেলা হয়েছে।"); await load();
    } catch { say("মোছা যায়নি।", true); }
    setBusy("");
  }

  const nav = (
    <div className="row">
      <a className="gb dk" href="/admin">ড্যাশবোর্ড</a><a className="gb dk" href="/admin/content">কনটেন্ট</a><a className="gb dk" href="/admin/mcq">MCQ</a><a className="gb dk" href="/admin/ads">বিজ্ঞাপন</a>
      {token && <button className="gb dk" onClick={() => logout()}>লগআউট</button>}
    </div>
  );

  if (!token) {
    return (
      <div className="dm"><style>{CSS}</style>
        <div className="top"><div className="in"><b>ডেমো ম্যানেজমেন্ট</b></div></div>
        <div className="login"><div className="card">
          <h2>অ্যাডমিন লগইন</h2><p className="mut">বিদ্যমান অ্যাডমিন অ্যাকাউন্টই ব্যবহার হবে।</p>
          <label className="f">ইমেইল<input className="inp" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
          <label className="f">পাসওয়ার্ড<input className="inp" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" onKeyDown={(e) => e.key === "Enter" && login()} /></label>
          <button className="pb" style={{ width: "100%" }} disabled={busy === "login"} onClick={login}>{busy === "login" ? "অপেক্ষা করুন…" : "লগইন"}</button>
        </div></div>
        {toast && <div className={"toast" + (toast.e ? " err" : "")}>{toast.m}</div>}
      </div>
    );
  }

  const thumbOf = (d: D) => d.thumb_url || d.image_url || "";
  return (
    <div className="dm"><style>{CSS}</style>
      <div className="top"><div className="in"><b>ডেমো ম্যানেজমেন্ট</b>{nav}</div></div>
      <div className="c">
        {form && (
          <div className="card">
            <h2>{form.isNew ? "নতুন ডেমো আপলোড" : "ডেমো সম্পাদনা"}</h2>
            <div className="g2">
              <label className="f">ডেমোর শিরোনাম *<input className="inp" maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <label className="f">সার্ভিস ক্যাটাগরি *
                <select className="inp" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {DEMO_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select></label>
            </div>
            <label className="f">সংক্ষিপ্ত বিবরণ<textarea className="inp" maxLength={600} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <div className="g2">
              <label className="f">পূর্ণ আকারের প্রিভিউ ছবি{form.isNew ? " *" : ""}<small>JPG, JPEG, PNG, WEBP — সর্বোচ্চ ৫ MB। {form.orig?.image_url && "নতুন দিলে পুরোনোটি বদলে যাবে।"}</small>
                <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })} /></label>
              <label className="f">থাম্বনেইল ছবি (ঐচ্ছিক)<small>না দিলে পূর্ণ ছবি থেকে স্বয়ংক্রিয় হালকা থাম্বনেইল তৈরি হবে।</small>
                <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(e) => setForm({ ...form, thumb: e.target.files?.[0] || null })} /></label>
              {form.category === "cv_review" && (
                <label className="f">“আগের” (Original) CV ছবি<small>রিভিউ ক্যাটাগরির জন্য — Before/After তুলনায় দেখাবে।</small>
                  <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(e) => setForm({ ...form, before: e.target.files?.[0] || null, rmBefore: false })} />
                  {form.orig?.before_url && !form.before && <span className="row"><small>বর্তমানে আছে</small><button type="button" className="gb" onClick={() => setForm({ ...form, rmBefore: !form.rmBefore })}>{form.rmBefore ? "মোছা বাতিল" : "সরান"}</button></span>}</label>
              )}
              <label className="f">PDF (ঐচ্ছিক)<small>সর্বোচ্চ ১০ MB।</small>
                <input type="file" accept=".pdf,application/pdf" onChange={(e) => setForm({ ...form, pdf: e.target.files?.[0] || null, rmPdf: false })} />
                {form.orig?.pdf_url && !form.pdf && <span className="row"><small>বর্তমানে আছে</small><button type="button" className="gb" onClick={() => setForm({ ...form, rmPdf: !form.rmPdf })}>{form.rmPdf ? "মোছা বাতিল" : "সরান"}</button></span>}</label>
              <label className="f">প্রদর্শনের ক্রম<small>ছোট সংখ্যা আগে দেখাবে।</small><input className="inp" type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
            </div>
            {form.orig && (form.orig.image_url || form.orig.thumb_url) && (
              <div className="pv">{form.orig.before_url && <img src={form.orig.before_url} alt="আগে" />}<img src={form.orig.image_url || form.orig.thumb_url!} alt="বর্তমান" /></div>
            )}
            <label className="f" style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 }}>
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} /> পাবলিশ করুন (বন্ধ থাকলে Draft — ভিজিটর দেখবে না)
            </label>
            {busy === "save" && <div className="prog"><i style={{ width: `${prog}%` }} /></div>}
            <div className="row" style={{ marginTop: 12 }}>
              <button className="pb" disabled={busy === "save"} onClick={save}>{busy === "save" ? `আপলোড/সেভ হচ্ছে… ${bn(prog)}%` : "সেভ করুন"}</button>
              <button className="gb" disabled={busy === "save"} onClick={() => setForm(null)}>বাতিল</button>
            </div>
          </div>
        )}

        <div className="card">
          <div className="bar">
            <input className="inp" placeholder="ডেমো খুঁজুন…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="inp" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">সব ক্যাটাগরি ({bn(rows.length)})</option>
              {DEMO_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label} ({bn(counts[c.key] || 0)})</option>)}
            </select>
            <button className="pb" onClick={add}>+ নতুন ডেমো</button>
          </div>
          {!loaded && <p className="mut">লোড হচ্ছে…</p>}
          {loaded && shown.length === 0 && <p className="mut">কোনো ডেমো পাওয়া যায়নি। “+ নতুন ডেমো” চেপে প্রথমটি যোগ করুন।</p>}
          {shown.map((d) => (
            <div className="item" key={d.id}>
              {thumbOf(d) ? <img className="th" src={thumbOf(d)} alt="" loading="lazy" /> : <div className="th" style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>PDF</div>}
              <div className="m"><b>{d.title}</b>
                <span className="bd cat">{catLabel(d.category)}</span>
                <span className={"bd " + (d.is_published ? "on" : "off")}>{d.is_published ? "পাবলিশড" : "Draft"}</span>
                <span className="mut"> ক্রম: {bn(d.sort_order)}{d.pdf_url ? " • PDF" : ""}{d.before_url ? " • Before/After" : ""}</span>
              </div>
              <div className="row">
                <button className="gb" disabled={!!busy} onClick={() => move(d, -1)} aria-label="উপরে">↑</button>
                <button className="gb" disabled={!!busy} onClick={() => move(d, 1)} aria-label="নিচে">↓</button>
                <button className="gb" disabled={!!busy} onClick={() => edit(d)}>সম্পাদনা</button>
                <button className="gb" disabled={!!busy} onClick={() => toggle(d)}>{d.is_published ? "আনপাবলিশ" : "পাবলিশ"}</button>
                <button className="gb dg" disabled={!!busy} onClick={() => setDel(d)}>মুছুন</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {del && (
        <div className="ov"><div className="card"><h2>ডেমো মুছবেন?</h2><p className="mut">“{del.title}” এবং এর সব ফাইল স্থায়ীভাবে মুছে যাবে। এটি ফেরানো যাবে না।</p>
          <div className="row"><button className="pb" style={{ background: "#B3261E" }} disabled={!!busy} onClick={remove}>হ্যাঁ, মুছুন</button><button className="gb" onClick={() => setDel(null)}>না</button></div></div></div>
      )}
      {toast && <div className={"toast" + (toast.e ? " err" : "")}>{toast.m}</div>}
    </div>
  );
}
