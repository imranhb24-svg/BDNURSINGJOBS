"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { sbUrl, sbKey } from "../../lib/supabase";
import { AD_POSITIONS, posLabel } from "../../lib/ads";

// ---------- টাইপ ----------
type Advertiser = { id: string; name: string; contact_name?: string | null; phone?: string | null; email?: string | null; website?: string | null; notes?: string | null; is_active: boolean };
type Campaign = { id: string; advertiser_id: string | null; name: string; start_at: string | null; end_at: string | null; budget_note?: string | null; is_active: boolean };
type Img = { id: string; image_url: string; mobile_url?: string | null; storage_path?: string | null; mobile_path?: string | null; width?: number | null; height?: number | null; sort_order?: number };
type Ad = { id: string; advertiser_id: string | null; campaign_id: string | null; title: string; placement: string; link_url: string; open_new_tab: boolean; alt_text?: string | null; rotation_seconds: number; is_active: boolean; start_at: string | null; end_at: string | null; ad_images?: Img[] };
type Stat = { ad_id: string; image_id: string; day: string; impressions: number; clicks: number };
type Settings = { adsense_enabled: boolean; adsense_client: string | null; adsense_slots: Record<string, string> };

// ---------- হেলপার ----------
const BN = "০১২৩৪৫৬৭৮৯";
const bn = (v: string | number) => String(v).replace(/\d/g, (d) => BN[+d]);
const num = (n: number) => bn(n.toLocaleString("en-US"));
const ctr = (c: number, i: number) => (i > 0 ? bn((c / i * 100).toFixed(2)) + "%" : "—");
const dhakaToday = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
const addDays = (d: string, n: number) => new Date(new Date(d + "T00:00:00Z").getTime() + n * 86400e3).toISOString().slice(0, 10);
const toLocalInput = (iso?: string | null) => { if (!iso) return ""; const d = new Date(iso); const p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);
const fmtDT = (iso?: string | null) => (iso ? bn(new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })) : "—");
const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); }));
const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

async function api(path: string, token: string, init: RequestInit = {}) {
  const r = await fetch(`${sbUrl}/rest/v1/${path}`, { ...init, headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  const t = await r.text();
  if (!r.ok) { const e: any = new Error(t || String(r.status)); e.status = r.status; throw e; }
  return t ? JSON.parse(t) : null;
}
const sPath = (url: string) => { const m = url.split("/object/public/ad-banners/")[1]; return m ? decodeURIComponent(m) : null; };
async function rmFiles(token: string, paths: (string | null | undefined)[]) {
  for (const p of paths) {
    if (!p) continue;
    try { await fetch(`${sbUrl}/storage/v1/object/ad-banners/${p.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE", headers: { apikey: sbKey, Authorization: `Bearer ${token}` } }); } catch {}
  }
}
function dims(file: File): Promise<{ w: number; h: number }> {
  return new Promise((res) => { const u = URL.createObjectURL(file); const im = new Image(); im.onload = () => { res({ w: im.naturalWidth, h: im.naturalHeight }); URL.revokeObjectURL(u); }; im.onerror = () => { res({ w: 0, h: 0 }); URL.revokeObjectURL(u); }; im.src = u; });
}

function adStatus(a: Ad, camps: Campaign[], advs: Advertiser[]): { t: string; c: string } {
  const now = Date.now();
  const c = camps.find((x) => x.id === a.campaign_id);
  const v = advs.find((x) => x.id === a.advertiser_id);
  if (!a.is_active) return { t: "বন্ধ", c: "off" };
  if (!a.ad_images?.length) return { t: "ছবি নেই", c: "warn" };
  if (a.start_at && new Date(a.start_at).getTime() > now) return { t: "নির্ধারিত", c: "sch" };
  if (a.end_at && new Date(a.end_at).getTime() <= now) return { t: "মেয়াদোত্তীর্ণ", c: "exp" };
  if (v && !v.is_active) return { t: "বিজ্ঞাপনদাতা বন্ধ", c: "off" };
  if (c) {
    if (!c.is_active) return { t: "ক্যাম্পেইন বন্ধ", c: "off" };
    if (c.start_at && new Date(c.start_at).getTime() > now) return { t: "ক্যাম্পেইন নির্ধারিত", c: "sch" };
    if (c.end_at && new Date(c.end_at).getTime() <= now) return { t: "ক্যাম্পেইন মেয়াদোত্তীর্ণ", c: "exp" };
  }
  return { t: "চলছে", c: "on" };
}

function csv(name: string, rows: (string | number)[][]) {
  const body = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// ---------- স্টাইল ----------
const CSS = `
.ad *{box-sizing:border-box}
.ad{font-family:'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif;background:#F6F1F5;min-height:100vh;color:#2A1E27;padding-bottom:70px}
.ad a{color:inherit;text-decoration:none}
.ad .top{background:#4A0029;color:#fff;position:sticky;top:0;z-index:10}
.ad .top .in{max-width:1100px;margin:0 auto;padding:6px 16px;min-height:58px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ad .top b{font-size:18px;font-weight:700}
.ad .c{max-width:1100px;margin:0 auto;padding:16px}
.ad .tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:12px}
.ad .tab{flex:0 0 auto;min-height:42px;padding:0 16px;border-radius:12px;border:1px solid #E0CCD8;background:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;color:#2A1E27}
.ad .tab.on{background:#B0006D;border-color:#B0006D;color:#fff}
.ad .card{background:#fff;border-radius:16px;padding:16px;margin-bottom:14px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.ad h2{margin:0 0 6px;font-size:20px;line-height:1.25}
.ad h3{margin:0 0 8px;font-size:16px;line-height:1.25}
.ad .mut{color:#6B5863;font-size:14px;margin:0 0 10px;line-height:1.5}
.ad .inp{width:100%;min-height:44px;border:1px solid #E0CCD8;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;background:#fff;color:#2A1E27}
.ad textarea.inp{padding:10px 12px;min-height:80px;resize:vertical}
.ad .inp:focus{outline:2px solid #B0006D;outline-offset:1px}
.ad label.f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600;margin-bottom:12px}
.ad label.f small{font-weight:400;color:#6B5863}
.ad .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.ad .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:0 14px}
@media (max-width:720px){.ad .g2,.ad .g3{grid-template-columns:1fr}}
.ad .pb{min-height:44px;padding:0 18px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.ad .pb:disabled{opacity:.55}
.ad .gb{min-height:38px;padding:0 12px;border-radius:10px;border:1px solid #E0CCD8;background:#fff;color:#2A1E27;font:inherit;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.ad .gb.dg{color:#B3261E;border-color:#F0C4C0}
.ad .gb.dk{background:transparent;color:#fff;border-color:#7A2D5B}
.ad .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ad .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px}
.ad .kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}
@media (max-width:720px){.ad .kpi{grid-template-columns:repeat(2,1fr)}}
.ad .k{background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 2px 10px rgba(61,10,42,.06)}
.ad .k .n{font-size:26px;font-weight:700;color:#B0006D;line-height:1.2}
.ad .k .l{font-size:13px;color:#6B5863}
.ad .tw{overflow-x:auto}
.ad table{width:100%;border-collapse:collapse;font-size:14px;min-width:560px}
.ad th,.ad td{text-align:left;padding:8px 8px;border-bottom:1px solid #F1E6ED;vertical-align:middle}
.ad th{font-size:13px;color:#6B5863;font-weight:600;white-space:nowrap}
.ad td.r,.ad th.r{text-align:right;white-space:nowrap}
.ad .bd{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12.5px;font-weight:700;white-space:nowrap}
.ad .bd.on{background:#E3F6E8;color:#14703A}.ad .bd.off{background:#EEE9EC;color:#5B4A55}.ad .bd.sch{background:#E5EEFF;color:#1B4DB3}.ad .bd.exp{background:#FDE7E5;color:#B3261E}.ad .bd.warn{background:#FFF3D6;color:#8A5A00}
.ad .item{border-bottom:1px solid #F1E6ED;padding:12px 0;display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}
.ad .item:last-child{border-bottom:0}
.ad .thumb{width:120px;height:60px;border-radius:8px;object-fit:cover;background:#F6F1F5;border:1px solid #EBDDE6;flex:0 0 auto}
.ad .imgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin-bottom:10px}
.ad .im{border:1px solid #EBDDE6;border-radius:12px;padding:8px;background:#FDFAFC}
.ad .im img{width:100%;height:80px;object-fit:contain;background:#F6F1F5;border-radius:8px;display:block}
.ad .im .row{margin-top:6px}
.ad .toast{position:fixed;left:50%;transform:translateX(-50%);bottom:22px;background:#2A1E27;color:#fff;padding:12px 18px;border-radius:12px;z-index:60;max-width:90vw}
.ad .toast.err{background:#B3261E}
.ad .sw{display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:600;cursor:pointer}
.ad .sw input{width:20px;height:20px;accent-color:#B0006D}
.ad .note{background:#FFF8E1;border:1px solid #F5E2A0;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.6;margin-bottom:12px}
.ad ul.pl{margin:0;padding-left:20px;font-size:14px;line-height:1.7;color:#3D2E38}
.ad svg.ch{width:100%;height:150px;display:block}
`;

function Bars({ data, color }: { data: { d: string; v: number }[]; color: string }) {
  const max = Math.max(1, ...data.map((x) => x.v));
  const w = 600, h = 140, bw = Math.max(2, w / Math.max(1, data.length) - 2);
  return (
    <svg className="ch" viewBox={`0 0 ${w} ${h + 18}`} preserveAspectRatio="none" role="img" aria-label="দৈনিক চার্ট">
      {data.map((x, i) => {
        const bh = Math.round((x.v / max) * h);
        return <rect key={x.d} x={i * (w / data.length) + 1} y={h - bh} width={bw} height={Math.max(bh, x.v ? 1 : 0)} rx="2" fill={color}><title>{bn(x.d)}: {num(x.v)}</title></rect>;
      })}
      <line x1="0" y1={h} x2={w} y2={h} stroke="#E0CCD8" />
    </svg>
  );
}

export default function AdsAdmin() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState<"dash" | "ads" | "camps" | "advs" | "sense">("dash");
  useEffect(() => { const h = location.hash.slice(1); if (["dash", "ads", "camps", "advs", "sense"].includes(h)) setTab(h as any); }, []);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState<{ m: string; e?: boolean } | null>(null);
  const [advs, setAdvs] = useState<Advertiser[]>([]);
  const [camps, setCamps] = useState<Campaign[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [range, setRange] = useState(30);
  const [settings, setSettings] = useState<Settings>({ adsense_enabled: false, adsense_client: "", adsense_slots: {} });
  const [loaded, setLoaded] = useState(false);

  const say = useCallback((m: string, e = false) => { setToast({ m, e }); setTimeout(() => setToast(null), 3200); }, []);
  const logout = useCallback((m = "") => { try { localStorage.removeItem("bnj_token"); } catch {} setToken(""); setLoaded(false); if (m) say(m, true); }, [say]);

  useEffect(() => { try { const t = localStorage.getItem("bnj_token"); if (t) setToken(t); } catch {} }, []);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const to = dhakaToday(), from = addDays(to, -(range - 1));
      const [a, c, v, s, st] = await Promise.all([
        api("ads?select=*,ad_images(id,image_url,mobile_url,storage_path,mobile_path,width,height,sort_order)&order=created_at.desc", token),
        api("ad_campaigns?select=*&order=created_at.desc", token),
        api("advertisers?select=*&order=created_at.desc", token),
        api("ad_settings?id=eq.1&select=*", token),
        api(`ad_daily_stats?select=*&day=gte.${from}&day=lte.${to}&limit=50000`, token),
      ]);
      a.forEach((x: Ad) => x.ad_images?.sort((p, q) => (p.sort_order ?? 0) - (q.sort_order ?? 0)));
      setAds(a); setCamps(c); setAdvs(v); setStats(st);
      if (s?.[0]) setSettings({ adsense_enabled: !!s[0].adsense_enabled, adsense_client: s[0].adsense_client || "", adsense_slots: s[0].adsense_slots || {} });
      setLoaded(true);
    } catch (e: any) {
      if (e?.status === 401 || /JWT|expired/i.test(String(e?.message))) logout("সেশন শেষ। আবার লগইন করুন।");
      else say("ডেটা আনা যায়নি। বিজ্ঞাপনের SQL (supabase/ad_system.sql) চালানো হয়েছে কি না দেখুন।", true);
    }
  }, [token, range, logout, say]);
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

  // ---------- পরিসংখ্যান ----------
  const per = useMemo(() => {
    const m = new Map<string, { i: number; c: number }>();
    for (const s of stats) { const o = m.get(s.ad_id) || { i: 0, c: 0 }; o.i += s.impressions; o.c += s.clicks; m.set(s.ad_id, o); }
    return m;
  }, [stats]);
  const totals = useMemo(() => { let i = 0, c = 0; per.forEach((v) => { i += v.i; c += v.c; }); return { i, c }; }, [per]);
  const daily = useMemo(() => {
    const to = dhakaToday(); const days: string[] = [];
    for (let k = range - 1; k >= 0; k--) days.push(addDays(to, -k));
    const m = new Map<string, { i: number; c: number }>();
    for (const s of stats) { const o = m.get(s.day) || { i: 0, c: 0 }; o.i += s.impressions; o.c += s.clicks; m.set(s.day, o); }
    return days.map((d) => ({ d, i: m.get(d)?.i || 0, c: m.get(d)?.c || 0 }));
  }, [stats, range]);
  const byPos = useMemo(() => AD_POSITIONS.map((p) => {
    let i = 0, c = 0, n = 0;
    ads.filter((a) => a.placement === p.key).forEach((a) => { n++; const v = per.get(a.id); if (v) { i += v.i; c += v.c; } });
    return { key: p.key, label: p.label, n, i, c };
  }), [ads, per]);
  const byAdv = useMemo(() => advs.map((v) => {
    let i = 0, c = 0, n = 0;
    ads.filter((a) => a.advertiser_id === v.id).forEach((a) => { n++; const x = per.get(a.id); if (x) { i += x.i; c += x.c; } });
    return { id: v.id, name: v.name, n, i, c };
  }).filter((x) => x.n > 0), [advs, ads, per]);
  const live = ads.filter((a) => adStatus(a, camps, advs).c === "on").length;
  const sched = ads.filter((a) => adStatus(a, camps, advs).c === "sch").length;
  const expd = ads.filter((a) => adStatus(a, camps, advs).c === "exp").length;

  function exportReport() {
    const rows: (string | number)[][] = [["বিজ্ঞাপন", "পজিশন", "বিজ্ঞাপনদাতা", "ক্যাম্পেইন", "স্ট্যাটাস", "ইমপ্রেশন", "ক্লিক", "CTR %"]];
    ads.forEach((a) => { const v = per.get(a.id) || { i: 0, c: 0 }; rows.push([a.title, posLabel(a.placement), advs.find((x) => x.id === a.advertiser_id)?.name || "", camps.find((x) => x.id === a.campaign_id)?.name || "", adStatus(a, camps, advs).t, v.i, v.c, v.i ? (v.c / v.i * 100).toFixed(2) : "0"]); });
    csv(`ad-report-${dhakaToday()}-last${range}d.csv`, rows);
  }

  // ---------- বিজ্ঞাপনদাতা ----------
  const [advForm, setAdvForm] = useState<Partial<Advertiser> | null>(null);
  async function saveAdv() {
    const f = advForm; if (!f) return;
    if (!f.name?.trim()) return say("নাম দিন।", true);
    if (f.website && !/^https?:\/\//i.test(f.website)) return say("ওয়েবসাইট https:// দিয়ে শুরু করুন।", true);
    setBusy("adv");
    try {
      const body = { name: f.name.trim(), contact_name: f.contact_name || null, phone: f.phone || null, email: f.email || null, website: f.website || null, notes: f.notes || null, is_active: f.is_active !== false };
      if (f.id) await api(`advertisers?id=eq.${f.id}`, token, { method: "PATCH", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      else await api("advertisers", token, { method: "POST", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      setAdvForm(null); say("সংরক্ষণ হয়েছে।"); await load();
    } catch (e: any) { say("সংরক্ষণ করা যায়নি: " + String(e?.message).slice(0, 120), true); }
    setBusy("");
  }
  async function delAdv(v: Advertiser) {
    if (!confirm(`“${v.name}” মুছবেন?`)) return;
    try { await api(`advertisers?id=eq.${v.id}`, token, { method: "DELETE", headers: { Prefer: "return=minimal" } }); say("মুছে ফেলা হয়েছে।"); await load(); }
    catch { say("মুছা যায়নি — এই বিজ্ঞাপনদাতার বিজ্ঞাপন/ক্যাম্পেইন আছে। আগে সেগুলো মুছুন বা বিজ্ঞাপনদাতাকে বন্ধ করুন।", true); }
  }

  // ---------- ক্যাম্পেইন ----------
  const [campForm, setCampForm] = useState<(Partial<Campaign> & { s?: string; e?: string }) | null>(null);
  async function saveCamp() {
    const f = campForm; if (!f) return;
    if (!f.name?.trim()) return say("ক্যাম্পেইনের নাম দিন।", true);
    const s = fromLocalInput(f.s || ""), e = fromLocalInput(f.e || "");
    if (s && e && new Date(e) <= new Date(s)) return say("শেষের তারিখ শুরুর পরে হতে হবে।", true);
    setBusy("camp");
    try {
      const body = { name: f.name.trim(), advertiser_id: f.advertiser_id || null, start_at: s, end_at: e, budget_note: f.budget_note || null, is_active: f.is_active !== false };
      if (f.id) await api(`ad_campaigns?id=eq.${f.id}`, token, { method: "PATCH", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      else await api("ad_campaigns", token, { method: "POST", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      setCampForm(null); say("সংরক্ষণ হয়েছে।"); await load();
    } catch (er: any) { say("সংরক্ষণ করা যায়নি: " + String(er?.message).slice(0, 120), true); }
    setBusy("");
  }
  async function delCamp(c: Campaign) {
    if (!confirm(`“${c.name}” মুছবেন? এর বিজ্ঞাপনগুলো থাকবে, শুধু ক্যাম্পেইন থেকে আলাদা হবে।`)) return;
    try { await api(`ad_campaigns?id=eq.${c.id}`, token, { method: "DELETE", headers: { Prefer: "return=minimal" } }); say("মুছে ফেলা হয়েছে।"); await load(); }
    catch { say("মুছা যায়নি।", true); }
  }
  async function patch(table: string, id: string, body: object) {
    try { await api(`${table}?id=eq.${id}`, token, { method: "PATCH", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } }); await load(); }
    catch { say("বদলানো যায়নি।", true); }
  }

  // ---------- বিজ্ঞাপন ----------
  type F = { id: string; isNew: boolean; title: string; advertiser_id: string; campaign_id: string; position: string; link_url: string; open_new_tab: boolean; alt_text: string; rotation_seconds: number; is_active: boolean; s: string; e: string; imgs: Img[] };
  const [form, setForm] = useState<F | null>(null);
  const [orig, setOrig] = useState<Img[]>([]);
  const [fresh, setFresh] = useState<string[]>([]); // এই সেশনে আপলোড হওয়া (সেভ না হলে মুছে ফেলা হবে)
  const [fPos, setFPos] = useState("");

  function newAd() { setOrig([]); setFresh([]); setForm({ id: uid(), isNew: true, title: "", advertiser_id: "", campaign_id: "", position: "top_banner", link_url: "https://", open_new_tab: true, alt_text: "", rotation_seconds: 6, is_active: true, s: "", e: "", imgs: [] }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function editAd(a: Ad) {
    const imgs = [...(a.ad_images || [])];
    setOrig(imgs); setFresh([]);
    setForm({ id: a.id, isNew: false, title: a.title, advertiser_id: a.advertiser_id || "", campaign_id: a.campaign_id || "", position: a.placement, link_url: a.link_url, open_new_tab: a.open_new_tab, alt_text: a.alt_text || "", rotation_seconds: a.rotation_seconds, is_active: a.is_active, s: toLocalInput(a.start_at), e: toLocalInput(a.end_at), imgs });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function cancelForm() { await rmFiles(token, fresh); setForm(null); setFresh([]); }

  async function upload(file: File, folder: string): Promise<{ url: string; path: string } | null> {
    if (!TYPES.includes(file.type)) { say("শুধু JPG, PNG, WEBP বা GIF ছবি দিন।", true); return null; }
    if (file.size > MAX_BYTES) { say(`ছবি ২ MB-এর কম হতে হবে (এটি ${bn((file.size / 1048576).toFixed(1))} MB)।`, true); return null; }
    const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const r = await fetch(`${sbUrl}/storage/v1/object/ad-banners/${path}`, { method: "POST", headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": file.type, "Cache-Control": "31536000" }, body: file });
    if (!r.ok) { say("আপলোড হয়নি। SQL চালানো হয়েছে কি না দেখুন।", true); return null; }
    return { url: `${sbUrl}/storage/v1/object/public/ad-banners/${path}`, path };
  }
  async function addImages(files: FileList | null) {
    if (!files || !form) return;
    setBusy("up");
    const added: Img[] = []; const paths: string[] = [];
    for (const f of Array.from(files)) {
      const d = await dims(f); const u = await upload(f, form.id);
      if (u) { added.push({ id: uid(), image_url: u.url, storage_path: u.path, width: d.w || null, height: d.h || null }); paths.push(u.path); }
    }
    setFresh((p) => [...p, ...paths]);
    setForm((o) => (o ? { ...o, imgs: [...o.imgs, ...added] } : o));
    setBusy("");
  }
  async function addMobile(idx: number, file: File | undefined) {
    if (!file || !form) return;
    setBusy("up");
    const u = await upload(file, form.id);
    if (u) { setFresh((p) => [...p, u.path]); const old = form.imgs[idx]; if (old.mobile_path && fresh.includes(old.mobile_path)) rmFiles(token, [old.mobile_path]); setForm((o) => o && ({ ...o, imgs: o.imgs.map((x, k) => (k === idx ? { ...x, mobile_url: u.url, mobile_path: u.path } : x)) })); }
    setBusy("");
  }
  function mv(idx: number, d: number) { setForm((o) => { if (!o) return o; const a = [...o.imgs]; const j = idx + d; if (j < 0 || j >= a.length) return o; [a[idx], a[j]] = [a[j], a[idx]]; return { ...o, imgs: a }; }); }
  function rmImg(idx: number) { setForm((o) => o && ({ ...o, imgs: o.imgs.filter((_, k) => k !== idx) })); }

  async function saveAd() {
    const f = form; if (!f) return;
    if (!f.title.trim()) return say("বিজ্ঞাপনের শিরোনাম দিন।", true);
    if (!/^https?:\/\//i.test(f.link_url) || f.link_url.length < 10) return say("লিংক https:// দিয়ে শুরু হতে হবে।", true);
    if (!f.imgs.length) return say("কমপক্ষে একটি ব্যানার ছবি দিন।", true);
    const s = fromLocalInput(f.s), e = fromLocalInput(f.e);
    if (s && e && new Date(e) <= new Date(s)) return say("শেষের তারিখ শুরুর পরে হতে হবে।", true);
    setBusy("save");
    try {
      const body = { title: f.title.trim().slice(0, 160), advertiser_id: f.advertiser_id || null, campaign_id: f.campaign_id || null, placement: f.position, link_url: f.link_url.trim(), open_new_tab: f.open_new_tab, alt_text: f.alt_text.trim() || null, rotation_seconds: Math.min(60, Math.max(3, Number(f.rotation_seconds) || 6)), is_active: f.is_active, start_at: s, end_at: e, updated_at: new Date().toISOString() };
      if (f.isNew) await api("ads", token, { method: "POST", body: JSON.stringify({ id: f.id, ...body }), headers: { Prefer: "return=minimal" } });
      else await api(`ads?id=eq.${f.id}`, token, { method: "PATCH", body: JSON.stringify(body), headers: { Prefer: "return=minimal" } });
      const rows = f.imgs.map((im, k) => ({ id: im.id, ad_id: f.id, image_url: im.image_url, mobile_url: im.mobile_url || null, storage_path: im.storage_path || sPath(im.image_url), mobile_path: im.mobile_path || (im.mobile_url ? sPath(im.mobile_url) : null), width: im.width || null, height: im.height || null, sort_order: k }));
      await api("ad_images?on_conflict=id", token, { method: "POST", body: JSON.stringify(rows), headers: { Prefer: "resolution=merge-duplicates,return=minimal" } });
      await api(`ad_images?ad_id=eq.${f.id}&id=not.in.(${rows.map((r) => r.id).join(",")})`, token, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      const keep = new Set(rows.flatMap((r) => [r.storage_path, r.mobile_path]).filter(Boolean) as string[]);
      const drop = [...orig.flatMap((o) => [o.storage_path || sPath(o.image_url), o.mobile_path || (o.mobile_url ? sPath(o.mobile_url) : null)]), ...fresh].filter((p): p is string => !!p && !keep.has(p));
      await rmFiles(token, drop);
      setForm(null); setFresh([]); say("বিজ্ঞাপন সংরক্ষণ হয়েছে।"); await load();
    } catch (er: any) { say("সংরক্ষণ করা যায়নি: " + String(er?.message).slice(0, 140), true); }
    setBusy("");
  }
  async function delAd(a: Ad) {
    if (!confirm(`“${a.title}” এবং এর সব ছবি ও পরিসংখ্যান মুছে ফেলবেন?`)) return;
    try {
      await api(`ads?id=eq.${a.id}`, token, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      await rmFiles(token, (a.ad_images || []).flatMap((i) => [i.storage_path || sPath(i.image_url), i.mobile_path || (i.mobile_url ? sPath(i.mobile_url) : null)]));
      say("মুছে ফেলা হয়েছে।"); await load();
    } catch { say("মুছা যায়নি।", true); }
  }

  // ---------- AdSense ----------
  async function saveSense() {
    const client = (settings.adsense_client || "").trim();
    if (settings.adsense_enabled && !/^ca-pub-\d{10,20}$/.test(client)) return say("Publisher ID এমন হতে হবে: ca-pub-1234567890123456", true);
    if (client && !/^ca-pub-\d{10,20}$/.test(client)) return say("Publisher ID ঠিক নয়।", true);
    const slots: Record<string, string> = {};
    for (const [k, v] of Object.entries(settings.adsense_slots)) { const t = String(v || "").trim(); if (!t) continue; if (!/^\d{6,20}$/.test(t)) return say(`“${posLabel(k)}”-এর স্লট ID শুধু সংখ্যা (৬–২০ অঙ্ক) হতে হবে।`, true); slots[k] = t; }
    setBusy("sense");
    try {
      await api("ad_settings?id=eq.1", token, { method: "PATCH", body: JSON.stringify({ adsense_enabled: settings.adsense_enabled, adsense_client: client || null, adsense_slots: slots, updated_at: new Date().toISOString() }), headers: { Prefer: "return=minimal" } });
      say("AdSense সেটিং সংরক্ষণ হয়েছে।"); await load();
    } catch { say("সংরক্ষণ করা যায়নি।", true); }
    setBusy("");
  }

  const head = (<><style>{CSS}</style></>);
  const Toast = toast ? <div className={toast.e ? "toast err" : "toast"} role="status">{toast.m}</div> : null;

  if (!token) return (
    <div className="ad">{head}<div className="c" style={{ maxWidth: 420, paddingTop: 50 }}><div className="card">
      <h2>বিজ্ঞাপন ম্যানেজমেন্ট: লগইন</h2>
      <p className="mut">কনটেন্ট প্যানেলের ইমেইল ও পাসওয়ার্ড দিন।</p>
      <label className="f">ইমেইল<input className="inp" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="f">পাসওয়ার্ড<input className="inp" type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} /></label>
      <button className="pb" style={{ width: "100%" }} disabled={busy === "login"} onClick={login}>{busy === "login" ? "অপেক্ষা করুন..." : "লগইন"}</button>
    </div></div>{Toast}</div>
  );

  const advName = (id: string | null) => advs.find((x) => x.id === id)?.name || "—";
  const campName = (id: string | null) => camps.find((x) => x.id === id)?.name || "—";
  const visAds = ads.filter((a) => !fPos || a.placement === fPos);

  return (
    <div className="ad">{head}
      <div className="top"><div className="in">
        <b>বিজ্ঞাপন ম্যানেজমেন্ট</b>
        <div className="row">
          <a className="gb dk" href="/admin">ড্যাশবোর্ড</a><a className="gb dk" href="/admin/content">কনটেন্ট</a><a className="gb dk" href="/admin/mcq">MCQ</a><a className="gb dk" href="/admin/site">সাইট</a><a className="gb dk" href="/admin/demos">ডেমো</a>
          <button className="gb dk" onClick={() => logout()}>লগআউট</button>
        </div>
      </div></div>

      <div className="c">
        <div className="tabs" role="tablist">
          {([["dash", "ড্যাশবোর্ড"], ["ads", "বিজ্ঞাপন"], ["camps", "ক্যাম্পেইন"], ["advs", "বিজ্ঞাপনদাতা"], ["sense", "Google AdSense"]] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "tab on" : "tab"} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        {!loaded && <div className="card"><p className="mut" style={{ margin: 0 }}>লোড হচ্ছে...</p></div>}

        {loaded && tab === "dash" && (<>
          <div className="bar">
            <h2 style={{ margin: 0 }}>পারফরম্যান্স</h2>
            <div className="row">
              <select className="inp" style={{ width: "auto" }} value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="সময়কাল">
                <option value={7}>শেষ ৭ দিন</option><option value={30}>শেষ ৩০ দিন</option><option value={90}>শেষ ৯০ দিন</option>
              </select>
              <button className="gb" onClick={exportReport}>CSV রিপোর্ট</button>
            </div>
          </div>
          <div className="kpi">
            <div className="k"><div className="n">{num(totals.i)}</div><div className="l">মোট ইমপ্রেশন</div></div>
            <div className="k"><div className="n">{num(totals.c)}</div><div className="l">মোট ক্লিক</div></div>
            <div className="k"><div className="n">{ctr(totals.c, totals.i)}</div><div className="l">CTR</div></div>
            <div className="k"><div className="n">{num(live)}</div><div className="l">চলমান বিজ্ঞাপন · নির্ধারিত {num(sched)} · মেয়াদোত্তীর্ণ {num(expd)}</div></div>
          </div>
          <div className="g2">
            <div className="card"><h3>দৈনিক ইমপ্রেশন</h3><Bars data={daily.map((d) => ({ d: d.d, v: d.i }))} color="#B0006D" /></div>
            <div className="card"><h3>দৈনিক ক্লিক</h3><Bars data={daily.map((d) => ({ d: d.d, v: d.c }))} color="#1B4DB3" /></div>
          </div>
          <div className="card"><h3>বিজ্ঞাপন অনুযায়ী</h3><div className="tw"><table>
            <thead><tr><th>বিজ্ঞাপন</th><th>পজিশন</th><th>স্ট্যাটাস</th><th className="r">ইমপ্রেশন</th><th className="r">ক্লিক</th><th className="r">CTR</th></tr></thead>
            <tbody>{[...ads].sort((a, b) => (per.get(b.id)?.i || 0) - (per.get(a.id)?.i || 0)).map((a) => { const v = per.get(a.id) || { i: 0, c: 0 }; const st = adStatus(a, camps, advs); return (
              <tr key={a.id}><td><b>{a.title}</b><div className="mut" style={{ margin: 0, fontSize: 12.5 }}>{advName(a.advertiser_id)}</div></td><td>{posLabel(a.placement)}</td><td><span className={`bd ${st.c}`}>{st.t}</span></td><td className="r">{num(v.i)}</td><td className="r">{num(v.c)}</td><td className="r">{ctr(v.c, v.i)}</td></tr>); })}
              {!ads.length && <tr><td colSpan={6} className="mut">এখনো কোনো বিজ্ঞাপন নেই।</td></tr>}</tbody></table></div></div>
          <div className="g2">
            <div className="card"><h3>পজিশন অনুযায়ী</h3><div className="tw"><table><thead><tr><th>পজিশন</th><th className="r">বিজ্ঞাপন</th><th className="r">ইমপ্রেশন</th><th className="r">ক্লিক</th><th className="r">CTR</th></tr></thead>
              <tbody>{byPos.map((p) => <tr key={p.key}><td>{p.label}</td><td className="r">{num(p.n)}</td><td className="r">{num(p.i)}</td><td className="r">{num(p.c)}</td><td className="r">{ctr(p.c, p.i)}</td></tr>)}</tbody></table></div></div>
            <div className="card"><h3>বিজ্ঞাপনদাতা অনুযায়ী</h3><div className="tw"><table><thead><tr><th>নাম</th><th className="r">বিজ্ঞাপন</th><th className="r">ইমপ্রেশন</th><th className="r">ক্লিক</th><th className="r">CTR</th></tr></thead>
              <tbody>{byAdv.map((p) => <tr key={p.id}><td>{p.name}</td><td className="r">{num(p.n)}</td><td className="r">{num(p.i)}</td><td className="r">{num(p.c)}</td><td className="r">{ctr(p.c, p.i)}</td></tr>)}{!byAdv.length && <tr><td colSpan={5} className="mut">তথ্য নেই।</td></tr>}</tbody></table></div></div>
          </div>
          <p className="mut">দিনের হিসাব ঢাকার সময় অনুযায়ী। একই ভিজিটরের একই ব্যানার সেশনে একবারই ইমপ্রেশন গোনা হয়।</p>
        </>)}

        {loaded && tab === "ads" && (<>
          <div className="bar">
            <select className="inp" style={{ width: "auto", maxWidth: "100%" }} value={fPos} onChange={(e) => setFPos(e.target.value)} aria-label="পজিশন ফিল্টার">
              <option value="">সব পজিশন</option>{AD_POSITIONS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
            <button className="pb" onClick={newAd}>+ নতুন বিজ্ঞাপন</button>
          </div>

          {form && (
            <div className="card">
              <h2>{form.isNew ? "নতুন বিজ্ঞাপন" : "বিজ্ঞাপন সম্পাদনা"}</h2>
              <label className="f">শিরোনাম (শুধু অ্যাডমিনের জন্য)<input className="inp" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
              <div className="g2">
                <label className="f">পজিশন<select className="inp" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}>{AD_POSITIONS.map((p) => <option key={p.key} value={p.key}>{p.label} — {p.size}</option>)}</select></label>
                <label className="f">ক্লিক করলে যে লিংকে যাবে<input className="inp" inputMode="url" value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} /></label>
              </div>
              <div className="g2">
                <label className="f">বিজ্ঞাপনদাতা<select className="inp" value={form.advertiser_id} onChange={(e) => setForm({ ...form, advertiser_id: e.target.value })}><option value="">— নেই —</option>{advs.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
                <label className="f">ক্যাম্পেইন<select className="inp" value={form.campaign_id} onChange={(e) => setForm({ ...form, campaign_id: e.target.value })}><option value="">— নেই —</option>{camps.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
              </div>
              <div className="g3">
                <label className="f">শুরু<small>খালি = এখনই</small><input className="inp" type="datetime-local" value={form.s} onChange={(e) => setForm({ ...form, s: e.target.value })} /></label>
                <label className="f">মেয়াদ শেষ<small>খালি = অনির্দিষ্ট</small><input className="inp" type="datetime-local" value={form.e} onChange={(e) => setForm({ ...form, e: e.target.value })} /></label>
                <label className="f">রোটেশন (সেকেন্ড)<small>৩–৬০</small><input className="inp" type="number" min={3} max={60} value={form.rotation_seconds} onChange={(e) => setForm({ ...form, rotation_seconds: Number(e.target.value) })} /></label>
              </div>
              <label className="f">ছবির বর্ণনা (alt text)<small>স্ক্রিন রিডার ও SEO-র জন্য; খালি রাখলে শিরোনাম যাবে</small><input className="inp" value={form.alt_text} onChange={(e) => setForm({ ...form, alt_text: e.target.value })} /></label>
              <div className="row" style={{ marginBottom: 14, gap: 20 }}>
                <label className="sw"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />চালু</label>
                <label className="sw"><input type="checkbox" checked={form.open_new_tab} onChange={(e) => setForm({ ...form, open_new_tab: e.target.checked })} />নতুন ট্যাবে খুলুক</label>
              </div>

              <h3>ব্যানার ছবি ({bn(form.imgs.length)}টি) — একাধিক দিলে স্বয়ংক্রিয়ভাবে ঘুরবে</h3>
              <p className="mut">প্রস্তাবিত সাইজ: {AD_POSITIONS.find((p) => p.key === form.position)?.size}। JPG/PNG/WEBP/GIF, সর্বোচ্চ ২ MB। মোবাইলের জন্য আলাদা ছবি ঐচ্ছিক।</p>
              <div className="imgs">
                {form.imgs.map((im, k) => (
                  <div className="im" key={im.id}>
                    <img src={im.image_url} alt={`ছবি ${bn(k + 1)}`} />
                    <div className="mut" style={{ margin: "4px 0 0", fontSize: 12.5 }}>{im.width ? `${bn(im.width)}×${bn(im.height || 0)}` : ""} {im.mobile_url ? "· মোবাইল ✓" : ""}</div>
                    <div className="row">
                      <button type="button" className="gb" onClick={() => mv(k, -1)} disabled={k === 0} aria-label="আগে নিন">↑</button>
                      <button type="button" className="gb" onClick={() => mv(k, 1)} disabled={k === form.imgs.length - 1} aria-label="পরে নিন">↓</button>
                      <button type="button" className="gb dg" onClick={() => rmImg(k)}>সরান</button>
                    </div>
                    <label className="gb" style={{ marginTop: 6, width: "100%", justifyContent: "center" }}>{im.mobile_url ? "মোবাইল ছবি বদলান" : "মোবাইল ছবি যোগ"}
                      <input type="file" accept={TYPES.join(",")} hidden onChange={(e) => { addMobile(k, e.target.files?.[0]); e.currentTarget.value = ""; }} /></label>
                  </div>
                ))}
              </div>
              <label className="gb" style={{ marginBottom: 14 }}>{busy === "up" ? "আপলোড হচ্ছে..." : "+ ছবি যোগ করুন (একাধিক বাছাই করা যাবে)"}
                <input type="file" accept={TYPES.join(",")} multiple hidden disabled={busy === "up"} onChange={(e) => { addImages(e.target.files); e.currentTarget.value = ""; }} /></label>

              <div className="row"><button className="pb" disabled={busy === "save" || busy === "up"} onClick={saveAd}>{busy === "save" ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}</button><button className="gb" onClick={cancelForm}>বাতিল</button></div>
            </div>
          )}

          <div className="card">
            {visAds.map((a) => { const st = adStatus(a, camps, advs); const v = per.get(a.id) || { i: 0, c: 0 }; return (
              <div className="item" key={a.id}>
                {a.ad_images?.[0] ? <img className="thumb" src={a.ad_images[0].image_url} alt="" /> : <div className="thumb" />}
                <div style={{ flex: "1 1 240px", minWidth: 0 }}>
                  <div className="row" style={{ gap: 8 }}><b>{a.title}</b><span className={`bd ${st.c}`}>{st.t}</span></div>
                  <div className="mut" style={{ margin: "2px 0", fontSize: 13 }}>{posLabel(a.placement)} · {bn(a.ad_images?.length || 0)}টি ছবি · {advName(a.advertiser_id)}{a.campaign_id ? ` · ${campName(a.campaign_id)}` : ""}</div>
                  <div className="mut" style={{ margin: 0, fontSize: 13 }}>{fmtDT(a.start_at)} → {a.end_at ? fmtDT(a.end_at) : "অনির্দিষ্ট"} · {num(v.i)} ইমপ্রেশন · {num(v.c)} ক্লিক · CTR {ctr(v.c, v.i)}</div>
                </div>
                <div className="row">
                  <button className="gb" onClick={() => patch("ads", a.id, { is_active: !a.is_active, updated_at: new Date().toISOString() })}>{a.is_active ? "বন্ধ করুন" : "চালু করুন"}</button>
                  <button className="gb" onClick={() => editAd(a)}>সম্পাদনা</button>
                  <button className="gb dg" onClick={() => delAd(a)}>মুছুন</button>
                </div>
              </div>); })}
            {!visAds.length && <p className="mut" style={{ margin: 0 }}>কোনো বিজ্ঞাপন নেই। “+ নতুন বিজ্ঞাপন” চাপুন।</p>}
          </div>
        </>)}

        {loaded && tab === "camps" && (<>
          <div className="bar"><h2 style={{ margin: 0 }}>ক্যাম্পেইন</h2><button className="pb" onClick={() => setCampForm({ is_active: true })}>+ নতুন ক্যাম্পেইন</button></div>
          {campForm && (
            <div className="card">
              <h2>{campForm.id ? "ক্যাম্পেইন সম্পাদনা" : "নতুন ক্যাম্পেইন"}</h2>
              <div className="g2">
                <label className="f">নাম<input className="inp" value={campForm.name || ""} onChange={(e) => setCampForm({ ...campForm, name: e.target.value })} /></label>
                <label className="f">বিজ্ঞাপনদাতা<select className="inp" value={campForm.advertiser_id || ""} onChange={(e) => setCampForm({ ...campForm, advertiser_id: e.target.value })}><option value="">— নেই —</option>{advs.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
                <label className="f">শুরু<input className="inp" type="datetime-local" value={campForm.s ?? toLocalInput(campForm.start_at)} onChange={(e) => setCampForm({ ...campForm, s: e.target.value })} /></label>
                <label className="f">মেয়াদ শেষ<input className="inp" type="datetime-local" value={campForm.e ?? toLocalInput(campForm.end_at)} onChange={(e) => setCampForm({ ...campForm, e: e.target.value })} /></label>
              </div>
              <label className="f">বাজেট / নোট<textarea className="inp" value={campForm.budget_note || ""} onChange={(e) => setCampForm({ ...campForm, budget_note: e.target.value })} /></label>
              <label className="sw" style={{ marginBottom: 12 }}><input type="checkbox" checked={campForm.is_active !== false} onChange={(e) => setCampForm({ ...campForm, is_active: e.target.checked })} />চালু</label>
              <div className="row"><button className="pb" disabled={busy === "camp"} onClick={saveCamp}>সংরক্ষণ</button><button className="gb" onClick={() => setCampForm(null)}>বাতিল</button></div>
            </div>
          )}
          <div className="card">
            {camps.map((c) => (
              <div className="item" key={c.id}>
                <div style={{ flex: "1 1 240px" }}>
                  <div className="row" style={{ gap: 8 }}><b>{c.name}</b><span className={`bd ${c.is_active ? "on" : "off"}`}>{c.is_active ? "চালু" : "বন্ধ"}</span></div>
                  <div className="mut" style={{ margin: "2px 0", fontSize: 13 }}>{advName(c.advertiser_id)} · {fmtDT(c.start_at)} → {c.end_at ? fmtDT(c.end_at) : "অনির্দিষ্ট"} · {bn(ads.filter((a) => a.campaign_id === c.id).length)}টি বিজ্ঞাপন</div>
                </div>
                <div className="row">
                  <button className="gb" onClick={() => patch("ad_campaigns", c.id, { is_active: !c.is_active })}>{c.is_active ? "বন্ধ করুন" : "চালু করুন"}</button>
                  <button className="gb" onClick={() => setCampForm({ ...c, s: toLocalInput(c.start_at), e: toLocalInput(c.end_at) })}>সম্পাদনা</button>
                  <button className="gb dg" onClick={() => delCamp(c)}>মুছুন</button>
                </div>
              </div>))}
            {!camps.length && <p className="mut" style={{ margin: 0 }}>কোনো ক্যাম্পেইন নেই।</p>}
          </div>
        </>)}

        {loaded && tab === "advs" && (<>
          <div className="bar"><h2 style={{ margin: 0 }}>বিজ্ঞাপনদাতা</h2><button className="pb" onClick={() => setAdvForm({ is_active: true })}>+ নতুন বিজ্ঞাপনদাতা</button></div>
          {advForm && (
            <div className="card">
              <h2>{advForm.id ? "বিজ্ঞাপনদাতা সম্পাদনা" : "নতুন বিজ্ঞাপনদাতা"}</h2>
              <div className="g2">
                <label className="f">নাম / প্রতিষ্ঠান<input className="inp" value={advForm.name || ""} onChange={(e) => setAdvForm({ ...advForm, name: e.target.value })} /></label>
                <label className="f">যোগাযোগের ব্যক্তি<input className="inp" value={advForm.contact_name || ""} onChange={(e) => setAdvForm({ ...advForm, contact_name: e.target.value })} /></label>
                <label className="f">ফোন<input className="inp" inputMode="tel" value={advForm.phone || ""} onChange={(e) => setAdvForm({ ...advForm, phone: e.target.value })} /></label>
                <label className="f">ইমেইল<input className="inp" type="email" value={advForm.email || ""} onChange={(e) => setAdvForm({ ...advForm, email: e.target.value })} /></label>
              </div>
              <label className="f">ওয়েবসাইট<input className="inp" inputMode="url" value={advForm.website || ""} onChange={(e) => setAdvForm({ ...advForm, website: e.target.value })} /></label>
              <label className="f">নোট<textarea className="inp" value={advForm.notes || ""} onChange={(e) => setAdvForm({ ...advForm, notes: e.target.value })} /></label>
              <label className="sw" style={{ marginBottom: 12 }}><input type="checkbox" checked={advForm.is_active !== false} onChange={(e) => setAdvForm({ ...advForm, is_active: e.target.checked })} />সক্রিয় (বন্ধ করলে এর সব বিজ্ঞাপন লুকানো থাকবে)</label>
              <div className="row"><button className="pb" disabled={busy === "adv"} onClick={saveAdv}>সংরক্ষণ</button><button className="gb" onClick={() => setAdvForm(null)}>বাতিল</button></div>
            </div>
          )}
          <div className="card">
            {advs.map((v) => (
              <div className="item" key={v.id}>
                <div style={{ flex: "1 1 240px" }}>
                  <div className="row" style={{ gap: 8 }}><b>{v.name}</b><span className={`bd ${v.is_active ? "on" : "off"}`}>{v.is_active ? "সক্রিয়" : "বন্ধ"}</span></div>
                  <div className="mut" style={{ margin: "2px 0", fontSize: 13 }}>{[v.contact_name, v.phone, v.email, v.website].filter(Boolean).join(" · ") || "যোগাযোগের তথ্য নেই"} · {bn(ads.filter((a) => a.advertiser_id === v.id).length)}টি বিজ্ঞাপন</div>
                </div>
                <div className="row">
                  <button className="gb" onClick={() => patch("advertisers", v.id, { is_active: !v.is_active })}>{v.is_active ? "বন্ধ করুন" : "চালু করুন"}</button>
                  <button className="gb" onClick={() => setAdvForm(v)}>সম্পাদনা</button>
                  <button className="gb dg" onClick={() => delAdv(v)}>মুছুন</button>
                </div>
              </div>))}
            {!advs.length && <p className="mut" style={{ margin: 0 }}>কোনো বিজ্ঞাপনদাতা নেই।</p>}
          </div>
        </>)}

        {loaded && tab === "sense" && (
          <div className="card">
            <h2>Google AdSense (আলাদা সেটিং)</h2>
            <p className="mut">ভবিষ্যতে ব্যবহারের জন্য। চালু না করা পর্যন্ত সাইটে AdSense-এর কোনো কোড লোড হয় না। নিজস্ব বিজ্ঞাপন থাকলে সেটিই আগে দেখাবে; না থাকলে AdSense।</p>
            <div className="note">⚠ এখানে শুধু Publisher ID (<code>ca-pub-…</code>) ও স্লট ID রাখুন — এগুলো পাবলিক তথ্য। AdSense পাসওয়ার্ড বা কোনো গোপন কী এখানে দেবেন না।</div>
            <label className="sw" style={{ marginBottom: 12 }}><input type="checkbox" checked={settings.adsense_enabled} onChange={(e) => setSettings({ ...settings, adsense_enabled: e.target.checked })} />AdSense চালু করুন</label>
            <label className="f">Publisher ID<small>যেমন: ca-pub-1234567890123456</small><input className="inp" value={settings.adsense_client || ""} onChange={(e) => setSettings({ ...settings, adsense_client: e.target.value })} /></label>
            <h3>পজিশন অনুযায়ী স্লট ID <small style={{ fontWeight: 400, color: "#6B5863" }}>(খালি রাখলে ঐ পজিশনে AdSense আসবে না)</small></h3>
            <div className="g2">
              {AD_POSITIONS.map((p) => (
                <label className="f" key={p.key}>{p.label}<input className="inp" inputMode="numeric" placeholder="শুধু সংখ্যা" value={settings.adsense_slots[p.key] || ""} onChange={(e) => setSettings({ ...settings, adsense_slots: { ...settings.adsense_slots, [p.key]: e.target.value } })} /></label>
              ))}
            </div>
            <button className="pb" disabled={busy === "sense"} onClick={saveSense}>সংরক্ষণ</button>
            <h3 style={{ marginTop: 20 }}>Google-এর নীতিমালা মেনে চলার চেকলিস্ট</h3>
            <ul className="pl">
              <li>রিভিউয়ের জন্য চালু করে শুধু Publisher ID দিন; অনুমোদনের পর স্লট ID বসান। সাইটে নিজস্ব, মূল কনটেন্ট থাকতে হবে।</li>
              <li>নিজের বিজ্ঞাপনে নিজে ক্লিক করবেন না, অন্যকেও ক্লিক করতে উৎসাহিত করবেন না — এতে অ্যাকাউন্ট বন্ধ হতে পারে।</li>
              <li>AdSense কোড বদলাবেন না; বিজ্ঞাপন ব্যানার/বাটনের সাথে মিলিয়ে বিভ্রান্তিকরভাবে বসাবেন না।</li>
              <li>প্রাইভেসি পলিসি পেজে কুকি ও Google বিজ্ঞাপন ব্যবহারের কথা লিখুন; ইউরোপীয় ভিজিটর থাকলে কনসেন্ট ব্যানার (CMP) লাগবে।</li>
              <li>ads.txt স্বয়ংক্রিয়ভাবে <code>/ads.txt</code> লিংকে তৈরি হবে (চালু ও Publisher ID থাকলে)।</li>
              <li>নিষিদ্ধ কনটেন্টের পেজে (প্রাপ্তবয়স্ক, কপিরাইট লঙ্ঘন ইত্যাদি) বিজ্ঞাপন দেখাবেন না।</li>
            </ul>
            <p className="mut" style={{ marginTop: 10 }}>ads.txt দেখুন: <a href="/ads.txt" target="_blank" rel="noopener noreferrer" style={{ color: "#B0006D", fontWeight: 600 }}>/ads.txt</a></p>
          </div>
        )}
      </div>
      {Toast}
    </div>
  );
}
