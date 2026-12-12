"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchResponse } from "../lib/search";

const GI: Record<string, React.ReactNode> = {
  jobs: <path d="M3 7h18v13H3zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />,
  news: <path d="M4 5h13v14H6a2 2 0 0 1-2-2V5zM17 8h3v9a2 2 0 0 1-2 2M7 9h7M7 13h7" />,
  articles: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  mcq: <path d="M9 11l2 2 4-4M5 4h14v16H5z" />,
  results: <path d="M5 20V10M12 20V4M19 20v-7" />,
  courses: <path d="M2 9l10-5 10 5-10 5-10-5zM6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" />,
};
const Gicon = ({ k }: { k: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{GI[k] ?? GI.news}</svg>
);

export const bnNum = (n: number) => n.toLocaleString("bn-BD");

// debounce করা লাইভ সার্চ
export function useSearch(q: string) {
  const [data, setData] = useState<SearchResponse | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const t = q.trim();
    if (!t) { setData(null); setBusy(false); return; }
    setBusy(true);
    const ctl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(t)}`, { signal: ctl.signal });
        setData(await r.json());
      } catch (e: any) { if (e?.name !== "AbortError") setData({ q: t, groups: [], total: 0 }); }
      finally { if (!ctl.signal.aborted) setBusy(false); }
    }, 250);
    return () => { clearTimeout(id); ctl.abort(); };
  }, [q]);
  return { data, busy };
}

export function SearchResults({ data, busy, q, onPick }: { data: SearchResponse | null; busy: boolean; q: string; onPick?: () => void }) {
  if (!q.trim()) return <p className="gs-hint">চাকরি, নিউজ, আর্টিকেল, MCQ, রেজাল্ট বা কোর্স — যেকোনো কিছু লিখে খুঁজুন।</p>;
  if (!data) return <p className="gs-hint">{busy ? "খোঁজা হচ্ছে..." : ""}</p>;
  if (data.total === 0) return <p className="gs-hint">{busy ? "খোঁজা হচ্ছে..." : `“${q}” এর জন্য কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।`}</p>;
  return (
    <div className="gs-res" style={{ opacity: busy ? 0.6 : 1 }}>
      {data.groups.map((g) => (
        <div key={g.key} className="gs-grp">
          <div className="gs-gh"><Gicon k={g.key} /><b className="font-bold">{g.label}</b><span>{bnNum(g.total)}</span></div>
          {g.items.map((it, i) => (
            <Link key={i} href={it.href} className="gs-it" onClick={onPick}>
              <span className="gs-t font-bold">{it.title}</span>
              {(it.sub || it.date) && <span className="gs-s">{[it.sub, it.date].filter(Boolean).join(" · ")}</span>}
            </Link>
          ))}
        </div>
      ))}
      <Link href={`/search?q=${encodeURIComponent(q.trim())}`} className="gs-all" onClick={onPick}>সব ফলাফল দেখুন ({bnNum(data.total)}) →</Link>
    </div>
  );
}

// নেভবারের সার্চ আইকন (.xsrch) চাপলে চালু হয়; Esc দিয়ে বন্ধ
export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { data, busy } = useSearch(q);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.(".xsrch")) { e.preventDefault(); e.stopPropagation(); setOpen(true); }
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onOpen = () => setOpen(true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("open-global-search", onOpen);
    return () => { document.removeEventListener("click", onClick, true); document.removeEventListener("keydown", onKey); window.removeEventListener("open-global-search", onOpen); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setTimeout(() => ref.current?.focus(), 30);
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;
  const close = () => setOpen(false);
  return (
    <div className="gs-ov" role="dialog" aria-modal="true" aria-label="সার্চ" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="gs-box">
        <form className="gs-in" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { close(); router.push(`/search?q=${encodeURIComponent(q.trim())}`); } }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8A7783" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="চাকরি, নিউজ, আর্টিকেল, MCQ, রেজাল্ট, কোর্স..." aria-label="সার্চ" />
          <button type="button" className="gs-x" onClick={close} aria-label="বন্ধ করুন">✕</button>
        </form>
        <SearchResults data={data} busy={busy} q={q} onPick={close} />
      </div>
    </div>
  );
}

// হোমপেজ হিরো সার্চ বার — টাইপ করলেই নিচে ক্যাটাগরি অনুযায়ী ফলাফল
export function HeroSearch({ placeholder }: { placeholder?: string }) {
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const { data, busy } = useSearch(q);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setFocus(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <form action="/search" method="get" className="xhs" ref={box} style={{ position: "relative" }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
      <label htmlFor="hq" style={{ position: "absolute", left: -9999 }}>খুঁজুন</label>
      <input id="hq" name="q" value={q} autoComplete="off" placeholder={placeholder || "চাকরি, নিউজ, MCQ, রেজাল্ট খুঁজুন"} onFocus={() => setFocus(true)} onChange={(e) => { setQ(e.target.value); setFocus(true); }} />
      <button type="submit">খুঁজুন</button>
      {focus && q.trim() && (
        <div className="gs-dd"><SearchResults data={data} busy={busy} q={q} onPick={() => setFocus(false)} /></div>
      )}
    </form>
  );
}
