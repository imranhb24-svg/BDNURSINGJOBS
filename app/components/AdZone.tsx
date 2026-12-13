"use client";
import { useEffect, useRef, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";
import { safeUrl, type ZoneAd, type ZoneData } from "../lib/ads";

// ---------- ডেটা (একই পজিশনের একাধিক জোন থাকলে একবারই রিকুয়েস্ট; ৬০ সেকেন্ড ক্যাশ) ----------
const cache = new Map<string, { t: number; p: Promise<ZoneData> }>();
function loadZone(position: string): Promise<ZoneData> {
  const hit = cache.get(position);
  if (hit && Date.now() - hit.t < 60_000) return hit.p;
  const p = fetch(`${sbUrl}/rest/v1/rpc/get_ad_zone`, {
    method: "POST",
    headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_position: position }),
  })
    .then((r) => (r.ok ? r.json() : { ads: [], adsense: null }))
    .then((d) => ({ ads: Array.isArray(d?.ads) ? d.ads : [], adsense: d?.adsense ?? null }) as ZoneData)
    .catch(() => ({ ads: [], adsense: null }) as ZoneData);
  cache.set(position, { t: Date.now(), p });
  return p;
}

function track(adId: string, imageId: string, event: "impression" | "click") {
  try {
    fetch(`${sbUrl}/rest/v1/rpc/track_ad_event`, {
      method: "POST", keepalive: true,
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_ad: adId, p_image: imageId, p_event: event }),
    }).catch(() => {});
  } catch {}
}

type Slide = { ad: ZoneAd; img: ZoneAd["images"][number] };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ---------- Google AdSense (আলাদা; অ্যাডমিনে চালু ও স্লট দেওয়া থাকলেই) ----------
let adsenseScript = "";
function AdSenseUnit({ client, slot }: { client: string; slot: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    if (adsenseScript !== client && !document.querySelector('script[data-adsbygoogle-loader]')) {
      const s = document.createElement("script");
      s.async = true; s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
      s.setAttribute("data-adsbygoogle-loader", "1");
      document.head.appendChild(s);
      adsenseScript = client;
    }
    try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch {}
  }, [client]);
  return (
    <div className="adz" data-ad-kind="adsense">
      <span className="adz-l">বিজ্ঞাপন</span>
      <ins className="adsbygoogle" style={{ display: "block", minHeight: 90 }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </div>
  );
}

// ---------- ব্যানার রোটেটর ----------
function Rotator({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const counted = useRef<Set<string>>(new Set());
  const cur = slides[i % slides.length];

  // স্ক্রিনে দেখা গেলে তবেই ইমপ্রেশন/রোটেশন
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting && e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // একটি স্লাইড প্রতি সেশনে একবারই গণনা
  useEffect(() => {
    if (!seen || document.hidden) return;
    const key = `bnj_imp_${cur.img.id}`;
    if (counted.current.has(key)) return;
    let already = false;
    try { already = sessionStorage.getItem(key) === "1"; sessionStorage.setItem(key, "1"); } catch {}
    counted.current.add(key);
    if (!already) track(cur.ad.id, cur.img.id, "impression");
  }, [seen, cur]);

  // স্বয়ংক্রিয় রোটেশন (ট্যাব লুকানো/হোভার/কম-মোশন সেটিং হলে থামে)
  useEffect(() => {
    if (slides.length < 2 || paused || !seen) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % slides.length); }, Math.max(3, cur.ad.secs) * 1000);
    return () => clearInterval(id);
  }, [slides.length, paused, seen, cur.ad.secs]);

  if (!safeUrl(cur.ad.link)) return null;
  const { img, ad } = cur;
  return (
    <div className="adz" ref={box} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} data-ad-kind="managed">
      <span className="adz-l">বিজ্ঞাপন</span>
      <a
        href={ad.link}
        target={ad.new_tab ? "_blank" : undefined}
        rel={ad.new_tab ? "sponsored noopener noreferrer" : "sponsored"}
        onClick={() => track(ad.id, img.id, "click")}
        onAuxClick={(e) => { if (e.button === 1) track(ad.id, img.id, "click"); }}
        className="adz-a"
      >
        <picture key={img.id} className="adz-p">
          {img.murl && <source media="(max-width: 640px)" srcSet={img.murl} />}
          <img src={img.url} alt={ad.alt} width={img.w || undefined} height={img.h || undefined} loading="lazy" decoding="async" />
        </picture>
      </a>
      {slides.length > 1 && (
        <span className="adz-d" aria-hidden="true">
          {slides.map((_, k) => <i key={k} className={k === i % slides.length ? "on" : ""} />)}
        </span>
      )}
    </div>
  );
}

export default function AdZone({ position, fallback = null }: { position: string; fallback?: React.ReactNode }) {
  const [data, setData] = useState<ZoneData | null>(null);
  useEffect(() => { let on = true; loadZone(position).then((d) => on && setData(d)); return () => { on = false; }; }, [position]);
  const [slides, setSlides] = useState<Slide[]>([]);
  useEffect(() => {
    if (!data) return;
    const all: Slide[] = [];
    for (const ad of data.ads) for (const img of ad.images) if (img.url?.startsWith("https://")) all.push({ ad, img });
    setSlides(shuffle(all));
  }, [data]);

  if (!data) return null; // লোড হওয়া পর্যন্ত কিছু দেখায় না
  if (data.ads.length > 0 && slides.length > 0) return <Rotator slides={slides} />;
  if (data.adsense) return <AdSenseUnit client={data.adsense.client} slot={data.adsense.slot} />;
  return <>{fallback}</>;
}
