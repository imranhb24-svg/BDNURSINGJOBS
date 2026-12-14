"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";
import { waLink, site } from "../site";
import type { Demo, DemoCategory } from "../lib/demos";

type Service = { t: string; d: string; name: string; cat: DemoCategory; f: string[] };
type Sel = Demo;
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

const imgOf = (d: Demo) => d.image_url || d.thumb_url || "";

// শুধু নির্বাচিত ডিজাইনের তথ্য দিয়েই মেসেজ তৈরি হয়
function buildMessage(s: Service, d: Demo, name: string, phone: string) {
  const img = imgOf(d);
  return [
    "🌸 *BD Nursing Jobs — নতুন অর্ডার*",
    "━━━━━━━━━━━━━━",
    `📌 সার্ভিস: ${s.name}`,
    `🎨 নির্বাচিত ডিজাইন: ${d.title}`,
    `🆔 ডিজাইন আইডি: ${d.id}`,
    img ? `🖼️ ডিজাইন প্রিভিউ: ${img}` : "",
    "━━━━━━━━━━━━━━",
    `👤 নাম: ${name.trim() || "—"}`,
    `📱 মোবাইল: ${phone.trim() || "—"}`,
    "━━━━━━━━━━━━━━",
    "আমি উপরের ডিজাইনটিতেই অর্ডার করতে চাই। ডিজাইনের ছবি সংযুক্ত করা হলো।",
  ].filter(Boolean).join("\n");
}
function plainOrderLink(s: Service) {
  return waLink(`🌸 *BD Nursing Jobs — নতুন অর্ডার*\n━━━━━━━━━━━━━━\n📌 সার্ভিস: ${s.name}\n━━━━━━━━━━━━━━\nআমি এই সার্ভিসটি অর্ডার করতে চাই।`);
}
// নির্বাচিত ডিজাইনের আসল ছবি ফাইল হিসেবে আনা (Share/Download-এর জন্য)
async function fetchImageFile(d: Demo): Promise<File | null> {
  const url = imgOf(d);
  if (!url) return null;
  try {
    const r = await fetch(url, { mode: "cors" });
    if (!r.ok) return null;
    const b = await r.blob();
    if (!b.type.startsWith("image/")) return null;
    const ext = b.type.includes("png") ? "png" : b.type.includes("webp") ? "webp" : "jpg";
    return new File([b], `bdnursingjobs-design-${d.id.slice(0, 8)}.${ext}`, { type: b.type });
  } catch { return null; }
}
function downloadFile(f: File) {
  const u = URL.createObjectURL(f);
  const a = document.createElement("a");
  a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}

export default function CvServices({ services }: { services: Service[] }) {
  const [cache, setCache] = useState<Partial<Record<DemoCategory, State>>>({});
  const [openCat, setOpenCat] = useState<DemoCategory | null>(null);
  const [viewIdx, setViewIdx] = useState<number | null>(null);
  const [picked, setPicked] = useState<Partial<Record<DemoCategory, Sel>>>({});
  const reqRef = useRef<Partial<Record<DemoCategory, boolean>>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const inflight = useRef<Set<string>>(new Set());
  const [orderFor, setOrderFor] = useState<{ svc: Service; demo: Demo } | null>(null);

  const toggle = (cat: DemoCategory, d: Demo) => setPicked((p) => ({ ...p, [cat]: p[cat]?.id === d.id ? undefined : d }));

  // নির্বাচন করার সাথে সাথেই ছবি আগে থেকে নামিয়ে রাখা, যাতে অর্ডারে ক্লিক করলেই Share কাজ করে
  useEffect(() => {
    Object.values(picked).forEach((d) => {
      if (!d || d.id in files || inflight.current.has(d.id)) return;
      inflight.current.add(d.id);
      fetchImageFile(d).then((f) => setFiles((m) => ({ ...m, [d.id]: f })));
    });
  }, [picked, files]);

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
    if (!openCat && !orderFor) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [openCat, orderFor]);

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
                  <span>নির্বাচিত ডিজাইন: <b>{sel.title}</b></span>
                  <button type="button" aria-label="নির্বাচন বাতিল" onClick={() => setPicked((p) => ({ ...p, [s.cat]: undefined }))}>✕</button>
                </div>
              )}
              <div className="sbtns">
                <button type="button" className="sb-demo" onClick={() => openGallery(s.cat)}><EyeI />ডেমো দেখুন</button>
                {sel
                  ? <button type="button" className="sb-order" onClick={() => setOrderFor({ svc: s, demo: sel })}><CartI />অর্ডার করুন</button>
                  : <a className="sb-order" href={plainOrderLink(s)} target="_blank" rel="noopener noreferrer"><CartI />অর্ডার করুন</a>}
              </div>
            </div>
          );
        })}
      </div>

      {orderFor && (
        <OrderModal key={orderFor.demo.id} svc={orderFor.svc} demo={orderFor.demo} file={files[orderFor.demo.id]} onClose={() => setOrderFor(null)} />
      )}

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
                  <p className="dg-hint">ডিজাইনে ট্যাপ করে পূর্ণ প্রিভিউ দেখুন। পছন্দ হলে <b>Select</b> চাপুন; আবার চাপলে বাতিল হবে।</p>
                  <div className="dg-grid">
                    {items.map((d, i) => {
                      const on = picked[openCat]?.id === d.id;
                      return (
                        <div key={d.id} className={"dg-th" + (on ? " on" : "")}>
                          <button type="button" className="dg-open" onClick={() => setViewIdx(i)} aria-label={`${d.title} — পূর্ণ প্রিভিউ`}>
                            <Thumb src={d.thumb_url || d.image_url} pdf={!d.thumb_url && !d.image_url} />
                            <span className="dg-tt">{d.title}</span>
                          </button>
                          <button type="button" className={"dg-sel" + (on ? " on" : "")} aria-pressed={on} onClick={() => toggle(openCat, d)}>{on ? "✓ Selected" : "Select"}</button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            <div className="dg-foot">
              {picked[openCat] ? <span className="dg-pk">Selected: <b>{picked[openCat]!.title}</b></span> : <span className="dg-pk m">ডিজাইন Select না করেও অর্ডার করা যাবে।</span>}
              {picked[openCat] && items.some((x) => x.id === picked[openCat]!.id) && (
                <button type="button" className="dg-btn alt" onClick={() => setViewIdx(items.findIndex((x) => x.id === picked[openCat]!.id))}>পূর্ণ প্রিভিউ</button>
              )}
              {picked[openCat]
                ? <button type="button" className="sb-order dg-ord" onClick={() => setOrderFor({ svc, demo: picked[openCat]! })}><CartI />Order Now</button>
                : <a className="sb-order dg-ord" href={plainOrderLink(svc)} target="_blank" rel="noopener noreferrer"><CartI />Order Now</a>}
            </div>
          </div>

          {viewIdx !== null && items[viewIdx] && (
            <Viewer
              items={items}
              idx={viewIdx}
              setIdx={setViewIdx}
              selectedId={picked[openCat]?.id}
              selectedTitle={picked[openCat]?.title}
              onSelect={(d) => toggle(openCat, d)}
              onOrder={() => picked[openCat] && setOrderFor({ svc, demo: picked[openCat]! })}
              onClose={() => setViewIdx(null)}
              isReview={openCat === "cv_review"}
            />
          )}
        </div>
      )}
    </>
  );
}

function OrderModal({ svc, demo, file, onClose }: { svc: Service; demo: Demo; file: File | null | undefined; onClose: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [canShare, setCanShare] = useState(false);
  const msg = buildMessage(svc, demo, name, phone);
  const hasImg = !!imgOf(demo);
  const loading = hasImg && file === undefined;

  useEffect(() => {
    try { setCanShare(!!file && typeof navigator !== "undefined" && typeof navigator.share === "function" && !!navigator.canShare && navigator.canShare({ files: [file] })); } catch { setCanShare(false); }
  }, [file]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const openWa = () => window.open(waLink(msg), "_blank", "noopener,noreferrer");
  async function share() {
    if (!file) return;
    try { await navigator.share({ files: [file], text: msg, title: "BD Nursing Jobs — অর্ডার" }); setNote("শেয়ার তালিকা থেকে WhatsApp বেছে আমাদের নম্বরটি নির্বাচন করে পাঠান।"); }
    catch (e: any) { if (e?.name !== "AbortError") setNote("শেয়ার করা যায়নি। নিচের ‘ছবি ডাউনলোড + WhatsApp’ ব্যবহার করুন।"); }
  }
  function downloadAndOpen() {
    if (file) downloadFile(file);
    openWa();
    setNote(file ? "ছবিটি ডাউনলোড হয়েছে। WhatsApp চ্যাটে 📎 চাপ দিয়ে ডাউনলোড হওয়া ছবিটি Attach করে পাঠান।" : "মেসেজে ডিজাইনের প্রিভিউ লিংক দেওয়া আছে।");
  }

  return (
    <div className="od-ov" role="dialog" aria-modal="true" aria-label="অর্ডার নিশ্চিত করুন" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="od-box">
        <div className="dg-head"><h3>অর্ডার নিশ্চিত করুন</h3><button type="button" className="dg-x" onClick={onClose} aria-label="বন্ধ করুন">✕</button></div>
        <div className="od-body">
          <div className="od-sum">
            {hasImg && /* eslint-disable-next-line @next/next/no-img-element */ <img src={imgOf(demo)} alt={demo.title} />}
            <div>
              <p><span>সার্ভিস</span><b>{svc.name}</b></p>
              <p><span>ডিজাইন</span><b>{demo.title}</b></p>
              <p><span>ডিজাইন আইডি</span><b className="od-id">{demo.id}</b></p>
            </div>
          </div>
          <label className="od-f">আপনার নাম (ঐচ্ছিক)<input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" /></label>
          <label className="od-f">মোবাইল নম্বর (ঐচ্ছিক)<input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} inputMode="tel" autoComplete="tel" /></label>

          {loading && <p className="od-n"><span className="dg-spin sm" /> ডিজাইনের ছবি প্রস্তুত হচ্ছে…</p>}
          {canShare ? (
            <>
              <button type="button" className="dg-btn big ord" onClick={share}><CartI />ছবিসহ অর্ডার পাঠান (Share)</button>
              <p className="od-n">শেয়ার তালিকায় WhatsApp বেছে আমাদের নম্বর <b>+{site.whatsapp}</b> নির্বাচন করুন। ছবি ও অর্ডার তথ্য একসাথে যাবে।</p>
              <button type="button" className="dg-btn alt" onClick={openWa}>শুধু মেসেজ WhatsApp-এ পাঠান</button>
            </>
          ) : (
            <>
              <button type="button" className="dg-btn big ord" disabled={loading} onClick={downloadAndOpen}><CartI />{file ? "ছবি ডাউনলোড + WhatsApp-এ পাঠান" : "WhatsApp-এ অর্ডার পাঠান"}</button>
              <p className="od-n">{file ? "এই ডিভাইস/ব্রাউজার সরাসরি ছবি শেয়ার করতে পারে না। তাই ছবিটি ডাউনলোড হবে এবং WhatsApp মেসেজ খুলবে; চ্যাটে ছবিটি Attach করে পাঠান।" : hasImg ? "ছবি সরাসরি আনা যায়নি; মেসেজে প্রিভিউ লিংক যাবে।" : "এই ডিজাইনের কোনো ছবি নেই; শুধু তথ্য যাবে।"}</p>
            </>
          )}
          {file && <button type="button" className="dg-btn alt" onClick={() => downloadFile(file)}>শুধু ছবি ডাউনলোড করুন</button>}
          {note && <p className="od-n ok" role="status">{note}</p>}
        </div>
      </div>
    </div>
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

function Viewer({ items, idx, setIdx, selectedId, selectedTitle, onSelect, onOrder, onClose, isReview }: {
  items: Demo[]; idx: number; setIdx: (i: number) => void; selectedId?: string; selectedTitle?: string; onSelect: (d: Demo) => void; onOrder: () => void; onClose: () => void; isReview: boolean;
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
        {selectedId && selectedId !== d.id && <p className="dv-note">Selected: <b>{selectedTitle}</b> — অর্ডার ওই ডিজাইনেই যাবে।</p>}
        {!selectedId && <p className="dv-note">অর্ডার করতে আগে এই ডিজাইনটি Select করুন।</p>}
        <div className="dv-btns">
          <button type="button" aria-pressed={selectedId === d.id} className={"dg-btn big" + (selectedId === d.id ? " done" : "")} onClick={() => onSelect(d)}>
            {selectedId === d.id ? "✓ Selected (বাতিল করতে চাপুন)" : "Select করুন"}
          </button>
          <button type="button" className="dg-btn big ord" disabled={!selectedId} onClick={onOrder}><CartI />Order Now</button>
        </div>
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
.dg-th{position:relative;display:flex;flex-direction:column;gap:6px;padding:6px;border:2px solid #EBDDE6;border-radius:14px;background:#fff;color:#2A1E27}
.dg-open{display:flex;flex-direction:column;gap:6px;border:0;background:transparent;padding:0;font:inherit;text-align:left;cursor:pointer;color:inherit}
.dg-sel{min-height:40px;border-radius:10px;border:1.5px solid #B0006D;background:#fff;color:#B0006D;font:inherit;font-weight:700;font-size:15px;cursor:pointer}
.dg-sel.on{background:#14703A;border-color:#14703A;color:#fff}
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
.dv-foot{padding:8px 12px calc(12px + env(safe-area-inset-bottom))}
.dv-note{margin:0 0 8px;font-size:13.5px;color:#E6CFDC;text-align:center}
.dv-btns{display:flex;gap:8px}.dv-btns .dg-btn{flex:1;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 10px;font-size:15px}
.dg-btn.ord{background:#B0006D}.dg-btn:disabled{opacity:.5;cursor:not-allowed}
.dg-btn.alt{background:#fff;color:#B0006D;border:1.5px solid #B0006D;width:100%;margin-top:8px}
.dg-foot .dg-btn.alt{width:auto;margin:0}
.dg-spin.sm{width:16px;height:16px;border-width:3px;vertical-align:-3px}
.od-ov{position:fixed;inset:0;z-index:10010;background:rgba(42,10,30,.7);display:flex;align-items:flex-end;justify-content:center}
@media (min-width:700px){.od-ov{align-items:center;padding:20px}}
.od-box{background:#fff;width:100%;max-width:520px;max-height:94vh;max-height:94dvh;border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden}
@media (min-width:700px){.od-box{border-radius:20px}}
.od-body{overflow-y:auto;padding:14px 16px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}
.od-sum{display:flex;gap:12px;background:#FBF3F8;border:1px solid #F0DCE8;border-radius:14px;padding:10px}
.od-sum img{width:84px;height:112px;object-fit:cover;object-position:top;border-radius:8px;flex:0 0 auto;background:#fff}
.od-sum p{margin:0 0 6px;display:flex;flex-direction:column;font-size:14px;color:#6B5863}.od-sum b{color:#2A1E27;font-size:15px;overflow-wrap:anywhere}.od-id{font-size:11.5px!important;font-family:monospace}
.od-f{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600}
.od-f input{min-height:44px;border:1px solid #E0CCD8;border-radius:12px;padding:0 12px;font:inherit;font-size:16px}
.od-n{margin:0;font-size:13.5px;color:#4A3A44;line-height:1.55}.od-n.ok{color:#14703A;font-weight:600}
`;
