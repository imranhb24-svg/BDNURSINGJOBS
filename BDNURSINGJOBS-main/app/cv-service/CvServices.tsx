"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";
import { waLink } from "../site";
import type { Demo, DemoCategory } from "../lib/demos";

type Service = { t: string; d: string; name: string; cat: DemoCategory; f: string[] };
type Sel = { id: string; title: string };
type State = { status: "loading" | "ok" | "error"; items: Demo[] };

const EyeI = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
);
const CartI = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20.5 8H6" /></svg>
);


const P = "#B0006D", PL = "#F6D3E7", BL = "#1D4ED8";
const Lines = ({ x, y, w, n, c = "#CBD5E1" }: { x: number; y: number; w: number; n: number; c?: string }) => (
  <>{Array.from({ length: n }).map((_, i) => <rect key={i} x={x} y={y + i * 9} width={i % 3 === 2 ? w * 0.6 : w} height="4" rx="2" fill={c} />)}</>
);
function Art({ cat }: { cat: DemoCategory }) {
  const blob = <ellipse cx="90" cy="80" rx="80" ry="72" fill={PL} />;
  return (
    <svg className="sart" viewBox="0 0 180 160" aria-hidden="true" focusable="false">
      {blob}
      {cat === "cv_creation" && (<g transform="rotate(-4 90 80)">
        <rect x="40" y="18" width="104" height="128" rx="6" fill="#fff" stroke="#E5E7EB" />
        <circle cx="70" cy="46" r="15" fill="#BFDBFE" /><circle cx="70" cy="42" r="6" fill="#92400E" opacity=".75" /><rect x="60" y="50" width="20" height="10" rx="5" fill="#fff" />
        <rect x="92" y="32" width="46" height="5" rx="2" fill={BL} /><rect x="92" y="42" width="32" height="4" rx="2" fill={BL} opacity=".6" />
        <rect x="44" y="62" width="96" height="6" rx="3" fill={BL} />
        <Lines x={48} y={76} w={34} n={5} /><Lines x={92} y={76} w={44} n={7} />
      </g>)}
      {cat === "cv_review" && (<g>
        <g transform="rotate(-6 60 80)"><rect x="18" y="26" width="64" height="94" rx="5" fill="#fff" stroke="#E5E7EB" /><circle cx="34" cy="42" r="8" fill="#BFDBFE" /><Lines x={46} y={38} w={30} n={3} /><Lines x={24} y={62} w={52} n={6} /></g>
        <path d="M84 84 q14 -18 30 -4" stroke={P} strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M110 70 l8 8 l-11 3z" fill={P} />
        <g transform="rotate(4 128 80)"><rect x="98" y="20" width="68" height="100" rx="5" fill="#fff" stroke="#E5E7EB" /><circle cx="114" cy="37" r="8" fill="#BFDBFE" /><rect x="126" y="32" width="34" height="5" rx="2" fill={BL} /><rect x="102" y="52" width="60" height="5" rx="2" fill={BL} /><Lines x={104} y={64} w={54} n={6} c="#93C5FD" /></g>
        <rect x="20" y="118" width="58" height="20" rx="10" fill="#6B7280" opacity=".9" /><text x="49" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">Before</text>
        <rect x="102" y="122" width="58" height="20" rx="10" fill={P} /><text x="131" y="136" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">After</text>
      </g>)}
      {cat === "cover_letter" && (<g>
        <rect x="30" y="20" width="108" height="124" rx="6" fill="#fff" stroke="#E5E7EB" />
        <rect x="30" y="20" width="108" height="26" rx="4" fill="#1E3A8A" /><text x="84" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">Cover Letter</text>
        <text x="40" y="62" fontSize="8.5" fontWeight="700" fill="#1E3A8A">Dear Hiring Manager,</text>
        <Lines x={40} y={72} w={88} n={8} />
        <g transform="rotate(35 140 90)"><rect x="134" y="30" width="9" height="110" rx="4" fill="#1F2937" /><rect x="134" y="70" width="9" height="5" fill="#D4A017" /><path d="M134 140 l4.5 14 l4.5 -14z" fill="#D4A017" /></g>
      </g>)}
      {cat === "job_application" && (<g>
        <rect x="30" y="26" width="120" height="82" rx="6" fill="#1F2937" /><rect x="35" y="31" width="110" height="72" rx="3" fill="#fff" />
        <circle cx="90" cy="46" r="9" fill="#16A34A" opacity=".85" /><text x="90" y="64" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={BL}>অনলাইন আবেদন</text>
        <circle cx="90" cy="78" r="8" fill="#16A34A" /><path d="M85.5 78 l3 3 l6 -6" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="44" y="90" width="92" height="9" rx="2" fill="#16A34A" /><text x="90" y="97.5" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff">আবেদন সফল হয়েছে!</text>
        <path d="M18 112 h144 l-8 14 h-128z" fill="#CBD5E1" />
      </g>)}
    </svg>
  );
}

const FIELDS = "id,category,title,description,thumb_url,image_url,before_url,pdf_url";

async function fetchDemos(cat: DemoCategory): Promise<Demo[]> {
  if (!sbUrl || !sbKey) throw new Error("env");
  const r = await fetch(
    `${sbUrl}/rest/v1/cv_demos?select=${FIELDS}&category=eq.${cat}&is_published=eq.true&order=sort_order.asc,created_at.desc&limit=200`,
    { headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` } }
  );
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()) as Demo[];
}

function orderLink(s: Service, sel?: Sel) {
  let m = `আমি "${s.name}" সার্ভিস অর্ডার করতে চাই।`;
  if (sel) m += `\nপছন্দের ডেমো: ${sel.title}\nডেমো আইডি: ${sel.id}`;
  return waLink(m);
}

export default function CvServices({ services }: { services: Service[] }) {
  const [cache, setCache] = useState<Partial<Record<DemoCategory, State>>>({});
  const [openCat, setOpenCat] = useState<DemoCategory | null>(null);
  const [viewIdx, setViewIdx] = useState<number | null>(null);
  const [picked, setPicked] = useState<Partial<Record<DemoCategory, Sel>>>({});
  const reqRef = useRef<Partial<Record<DemoCategory, boolean>>>({});

  const load = useCallback((cat: DemoCategory, force = false) => {
    if (reqRef.current[cat] && !force) return;
    reqRef.current[cat] = true;
    setCache((c) => ({ ...c, [cat]: { status: "loading", items: [] } }));
    fetchDemos(cat)
      .then((items) => setCache((c) => ({ ...c, [cat]: { status: "ok", items } })))
      .catch(() => { reqRef.current[cat] = false; setCache((c) => ({ ...c, [cat]: { status: "error", items: [] } })); });
  }, []);

  const openGallery = (cat: DemoCategory) => { setOpenCat(cat); setViewIdx(null); load(cat); };
  const closeAll = () => { setViewIdx(null); setOpenCat(null); };

  // মডাল খোলা থাকলে পেছনের পেজ স্ক্রল বন্ধ
  useEffect(() => {
    if (!openCat) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [openCat]);

  const svc = services.find((s) => s.cat === openCat);
  const st = openCat ? cache[openCat] : undefined;
  const items = st?.items ?? [];

  return (
    <>
      <style>{CSS}</style>
      <div className="cgrid">
        {services.map((s) => {
          const sel = picked[s.cat];
          return (
            <div key={s.t} className="scard">
              <div className="stop">
                <div className="stxt">
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                  <ul className="sfeat">{s.f.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
                <Art cat={s.cat} />
              </div>
              {sel && (
                <div className="dsel" role="status">
                  <span>নির্বাচিত ডেমো: <b>{sel.title}</b></span>
                  <button type="button" aria-label="নির্বাচন বাতিল" onClick={() => setPicked((p) => ({ ...p, [s.cat]: undefined }))}>✕</button>
                </div>
              )}
              <div className="sbtns">
                <button type="button" className="sb-demo" onClick={() => openGallery(s.cat)}><EyeI />ডেমো দেখুন</button>
                <a className="sb-order" href={orderLink(s, sel)} target="_blank" rel="noopener noreferrer"><CartI />অর্ডার করুন</a>
              </div>
            </div>
          );
        })}
      </div>

      {openCat && svc && (
        <div className="dg-ov" role="dialog" aria-modal="true" aria-label={`${svc.t} ডেমো গ্যালারি`} onClick={(e) => { if (e.target === e.currentTarget) closeAll(); }}>
          <div className="dg-box">
            <div className="dg-head">
              <h3>{svc.t} — ডেমো গ্যালারি</h3>
              <button type="button" className="dg-x" onClick={closeAll} aria-label="বন্ধ করুন">✕</button>
            </div>
            <div className="dg-body">
              {(!st || st.status === "loading") && (
                <div className="dg-state"><span className="dg-spin" /><p>ডেমো লোড হচ্ছে…</p></div>
              )}
              {st?.status === "error" && (
                <div className="dg-state"><p>ডেমো লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p><button type="button" className="dg-btn" onClick={() => load(openCat, true)}>আবার চেষ্টা করুন</button></div>
              )}
              {st?.status === "ok" && items.length === 0 && (
                <div className="dg-state"><div className="dg-empty">🗂️</div><p><b>এই সার্ভিসের ডেমো শীঘ্রই যোগ করা হবে।</b></p><p className="m">আপাতত নমুনা দেখতে চাইলে WhatsApp-এ জানান।</p></div>
              )}
              {st?.status === "ok" && items.length > 0 && (
                <>
                  <p className="dg-hint">যেকোনো ডেমোতে ট্যাপ করে বড় করে দেখুন, তারপর পছন্দ হলে নির্বাচন করুন।</p>
                  <div className="dg-grid">
                    {items.map((d, i) => (
                      <button type="button" key={d.id} className={"dg-th" + (picked[openCat]?.id === d.id ? " on" : "")} onClick={() => setViewIdx(i)}>
                        <Thumb src={d.thumb_url || d.image_url} pdf={!d.thumb_url && !d.image_url} />
                        {picked[openCat]?.id === d.id && <span className="dg-chk">✓ নির্বাচিত</span>}
                        <span className="dg-tt">{d.title}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="dg-foot">
              {picked[openCat] ? <span className="dg-pk">নির্বাচিত: <b>{picked[openCat]!.title}</b></span> : <span className="dg-pk m">ডেমো নির্বাচন না করেও অর্ডার করা যাবে।</span>}
              <a className="sb-order dg-ord" href={orderLink(svc, picked[openCat])} target="_blank" rel="noopener noreferrer"><CartI />অর্ডার করুন</a>
            </div>
          </div>

          {viewIdx !== null && items[viewIdx] && (
            <Viewer
              items={items}
              idx={viewIdx}
              setIdx={setViewIdx}
              selectedId={picked[openCat]?.id}
              onSelect={(d) => { setPicked((p) => ({ ...p, [openCat]: { id: d.id, title: d.title } })); setViewIdx(null); }}
              onClose={() => setViewIdx(null)}
              isReview={openCat === "cv_review"}
            />
          )}
        </div>
      )}
    </>
  );
}

function Thumb({ src, pdf }: { src?: string | null; pdf?: boolean }) {
  const [bad, setBad] = useState(false);
  const [ok, setOk] = useState(false);
  if (!src || bad) return <span className="dg-ph">{pdf ? "PDF" : "ছবি নেই"}</span>;
  return (
    <span className="dg-imgw">
      {!ok && <span className="dg-sk" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" decoding="async" onLoad={() => setOk(true)} onError={() => setBad(true)} style={{ opacity: ok ? 1 : 0 }} />
    </span>
  );
}

function Viewer({ items, idx, setIdx, selectedId, onSelect, onClose, isReview }: {
  items: Demo[]; idx: number; setIdx: (i: number) => void; selectedId?: string; onSelect: (d: Demo) => void; onClose: () => void; isReview: boolean;
}) {
  const d = items[idx];
  const hasImg = !!(d.image_url || d.thumb_url);
  const [mode, setMode] = useState<"after" | "before" | "pdf">("after");
  const [zoom, setZoom] = useState(1);
  const [loaded, setLoaded] = useState(false);
  const [bad, setBad] = useState(false);
  const total = items.length;
  const go = useCallback((n: number) => setIdx((n + total) % total), [setIdx, total]);

  useEffect(() => { setMode(!hasImg && d.pdf_url ? "pdf" : "after"); setZoom(1); setLoaded(false); setBad(false); }, [d.id, hasImg, d.pdf_url]);
  useEffect(() => { setLoaded(false); setBad(false); }, [mode]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      else if (e.key === "ArrowRight") go(idx + 1);
      else if (e.key === "ArrowLeft") go(idx - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go, idx, onClose]);

  const showBefore = isReview && !!d.before_url;
  const src = mode === "before" ? d.before_url : d.image_url || d.thumb_url;
  const isPdf = mode === "pdf" && !!d.pdf_url;
  const touch = useRef<number | null>(null);

  return (
    <div className="dv" role="dialog" aria-modal="true" aria-label={d.title}>
      <div className="dv-head">
        <div className="dv-t"><b>{d.title}</b><span>{idx + 1} / {total}</span></div>
        <button type="button" className="dg-x" onClick={onClose} aria-label="বন্ধ করুন">✕</button>
      </div>

      <div className="dv-tools">
        {(showBefore || (hasImg && d.pdf_url)) && (
          <div className="dv-seg">
            {showBefore && <button type="button" className={mode === "before" ? "on" : ""} onClick={() => setMode("before")}>আগে (Before)</button>}
            {hasImg && <button type="button" className={mode === "after" ? "on" : ""} onClick={() => setMode("after")}>{showBefore ? "পরে (After)" : "ছবি"}</button>}
            {d.pdf_url && <button type="button" className={mode === "pdf" ? "on" : ""} onClick={() => setMode("pdf")}>PDF</button>}
          </div>
        )}
        {!isPdf && (
          <div className="dv-zoom">
            <button type="button" onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))} disabled={zoom <= 1} aria-label="ছোট করুন">−</button>
            <button type="button" onClick={() => setZoom(1)} aria-label="রিসেট">{Math.round(zoom * 100)}%</button>
            <button type="button" onClick={() => setZoom((z) => Math.min(4, +(z + 0.5).toFixed(1)))} disabled={zoom >= 4} aria-label="বড় করুন">+</button>
          </div>
        )}
      </div>

      <div
        className="dv-stage"
        onTouchStart={(e) => { touch.current = zoom === 1 ? e.touches[0].clientX : null; }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current; touch.current = null;
          if (Math.abs(dx) > 70) go(idx + (dx < 0 ? 1 : -1));
        }}
      >
        {isPdf ? (
          <iframe key={d.pdf_url!} className="dv-pdf" src={d.pdf_url!} title={d.title} />
        ) : bad || !src ? (
          <div className="dg-state" style={{ color: "#fff" }}><p>ছবিটি দেখানো যাচ্ছে না।</p></div>
        ) : (
          <div className="dv-scroll">
            {!loaded && <span className="dg-spin" style={{ position: "absolute", top: "45%", left: "calc(50% - 18px)" }} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={src} src={src} alt={d.title} draggable={false} onLoad={() => setLoaded(true)} onError={() => setBad(true)} style={{ width: `${zoom * 100}%`, opacity: loaded ? 1 : 0 }} />
          </div>
        )}
        {total > 1 && (<>
          <button type="button" className="dv-nav l" onClick={() => go(idx - 1)} aria-label="আগেরটি">‹</button>
          <button type="button" className="dv-nav r" onClick={() => go(idx + 1)} aria-label="পরেরটি">›</button>
        </>)}
      </div>

      {(d.description) && <p className="dv-desc">{d.description}</p>}
      <div className="dv-foot">
        <button type="button" className={"dg-btn big" + (selectedId === d.id ? " done" : "")} onClick={() => onSelect(d)}>
          {selectedId === d.id ? "✓ নির্বাচিত — এই ডিজাইনটি পছন্দ হয়েছে" : "এই ডিজাইনটি পছন্দ হয়েছে"}
        </button>
      </div>
    </div>
  );
}

const CSS = `
.scard .stop{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%}
.scard .stxt{flex:1 1 55%;min-width:0;display:flex;flex-direction:column;gap:8px}
.scard .sart{flex:0 1 42%;width:42%;max-width:190px;height:auto}
.scard .sfeat{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;font-size:15px;color:#3D2E38}
.scard .sfeat li{display:flex;align-items:center;gap:8px;line-height:1.3}
.scard .sfeat li::before{content:"✓";flex:0 0 18px;height:18px;border-radius:50%;background:#B0006D;color:#fff;font-size:11px;display:inline-flex;align-items:center;justify-content:center}
.scard .sbtns{display:flex;flex-direction:row;flex-wrap:nowrap;gap:10px;width:100%;margin-top:auto;padding-top:6px}
.scard .sbtns>*{flex:1 1 0;min-width:0;box-sizing:border-box;min-height:48px;padding:0 8px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-weight:700;font-size:clamp(13.5px,3.6vw,17px);line-height:1.1;white-space:nowrap;cursor:pointer;text-decoration:none}
.scard .sb-demo{background:#fff;color:#B0006D;border:1.5px solid #B0006D}
.scard .sb-demo:hover{background:#FCEFF7}
.scard .sb-order,.sb-order{background:#B0006D;color:#fff;border:1.5px solid #B0006D}
.scard .sb-order:hover,.sb-order:hover{background:#8A0053}
.scard .sbtns svg{flex:0 0 auto}
@media (max-width:340px){.scard .sbtns>*{font-size:12.5px;gap:4px;padding:0 4px}.scard .sbtns svg{width:15px;height:15px}}
.dsel{display:flex;align-items:center;gap:8px;width:100%;background:#FCEFF7;border:1px solid #F0C4DD;border-radius:10px;padding:6px 10px;font-size:14px;color:#4A0029}
.dsel span{flex:1;min-width:0;overflow-wrap:anywhere}
.dsel button{border:0;background:transparent;color:#B0006D;font-size:16px;cursor:pointer;min-width:32px;min-height:32px}
.dg-ov{position:fixed;inset:0;z-index:10000;background:rgba(42,10,30,.62);display:flex;align-items:flex-end;justify-content:center;padding:0}
@media (min-width:700px){.dg-ov{align-items:center;padding:20px}}
.dg-box{background:#fff;width:100%;max-width:980px;max-height:92vh;max-height:92dvh;border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.35)}
@media (min-width:700px){.dg-box{border-radius:20px}}
.dg-head{background:linear-gradient(90deg,#8A0053,#B0006D);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px 12px 18px}
.dg-head h3{margin:0;color:#fff;font-size:clamp(17px,4.4vw,21px);line-height:1.3}
.dg-x{flex:0 0 auto;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:18px;cursor:pointer}
.dg-x:hover{background:rgba(255,255,255,.3)}
.dg-body{flex:1;overflow-y:auto;padding:14px;-webkit-overflow-scrolling:touch;min-height:200px}
.dg-hint{margin:0 0 12px;background:#F8EEF4;border-radius:10px;padding:9px 12px;font-size:14px;color:#5B4A55}
.dg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
@media (max-width:380px){.dg-grid{grid-template-columns:repeat(2,1fr);gap:8px}}
.dg-th{position:relative;display:flex;flex-direction:column;gap:6px;padding:6px;border:2px solid #EBDDE6;border-radius:14px;background:#fff;font:inherit;cursor:pointer;text-align:left;color:#2A1E27}
.dg-th:hover{border-color:#B0006D}
.dg-th.on{border-color:#B0006D;box-shadow:0 0 0 3px #F6D3E7}
.dg-imgw,.dg-ph{display:block;position:relative;aspect-ratio:3/4;border-radius:10px;overflow:hidden;background:#F6F1F5}
.dg-imgw img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;transition:opacity .25s}
.dg-ph{display:flex;align-items:center;justify-content:center;color:#8B7080;font-weight:700;font-size:15px}
.dg-sk{position:absolute;inset:0;background:linear-gradient(90deg,#F3EAF0,#FAF5F8,#F3EAF0);background-size:200% 100%;animation:dgsk 1.2s infinite}
@keyframes dgsk{to{background-position:-200% 0}}
.dg-tt{font-size:14px;font-weight:600;line-height:1.3;padding:0 2px 2px;overflow-wrap:anywhere}
.dg-chk{position:absolute;top:10px;right:10px;background:#B0006D;color:#fff;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px}
.dg-state{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:40px 16px;min-height:200px}
.dg-state p{margin:0;line-height:1.6}.dg-state .m{color:#6B5863;font-size:15px}
.dg-empty{font-size:44px}
.dg-spin{width:36px;height:36px;border-radius:50%;border:4px solid #F0C4DD;border-top-color:#B0006D;animation:dgsp .8s linear infinite;display:inline-block}
@keyframes dgsp{to{transform:rotate(360deg)}}
.dg-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #EBDDE6;background:#FDFAFC}
.dg-pk{flex:1 1 180px;font-size:14.5px;overflow-wrap:anywhere}.dg-pk.m{color:#6B5863}
.sb-order.dg-ord{flex:0 0 auto;min-height:46px;padding:0 20px;border-radius:12px;display:inline-flex;align-items:center;gap:8px;font-weight:700;text-decoration:none}
.dg-btn{min-height:46px;padding:0 20px;border-radius:12px;border:0;background:#B0006D;color:#fff;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.dg-btn.big{width:100%;min-height:52px;font-size:17px}
.dg-btn.done{background:#14703A}
.dv{position:fixed;inset:0;z-index:10001;background:#1E0F18;display:flex;flex-direction:column;color:#fff}
.dv-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px 6px 16px;padding-top:calc(10px + env(safe-area-inset-top))}
.dv-t{display:flex;flex-direction:column;min-width:0}.dv-t b{font-size:17px;overflow-wrap:anywhere}.dv-t span{font-size:13px;color:#D9B8C9}
.dv-tools{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:4px 12px 8px}
.dv-seg,.dv-zoom{display:inline-flex;border:1px solid #6B3A55;border-radius:10px;overflow:hidden}
.dv-seg button,.dv-zoom button{min-height:40px;min-width:44px;padding:0 12px;border:0;background:transparent;color:#fff;font:inherit;font-size:15px;cursor:pointer}
.dv-seg button.on{background:#B0006D}.dv-zoom button:disabled{opacity:.4}
.dv-stage{position:relative;flex:1;min-height:0;display:flex}
.dv-scroll{position:relative;flex:1;overflow:auto;-webkit-overflow-scrolling:touch;background:#2A1722;text-align:center}
.dv-scroll img{display:block;margin:0 auto;max-width:none;height:auto;transition:opacity .2s;user-select:none}
.dv-pdf{flex:1;width:100%;border:0;background:#fff}
.dv-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:56px;border:0;border-radius:12px;background:rgba(0,0,0,.5);color:#fff;font-size:32px;line-height:1;cursor:pointer;z-index:2}
.dv-nav.l{left:6px}.dv-nav.r{right:6px}
.dv-desc{margin:0;padding:8px 16px 0;font-size:14px;color:#E6CFDC;max-height:64px;overflow:auto}
.dv-foot{padding:10px 12px calc(12px + env(safe-area-inset-bottom))}
`;
