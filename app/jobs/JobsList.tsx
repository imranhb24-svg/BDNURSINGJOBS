"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdSlot from "../components/ManagedAdSlot";
import ShareBar from "../components/ShareBar";
import OrgLogo from "../components/OrgLogo";
import type { Job } from "./data";
import { TYPES, SORTS } from "./consts";

export type JobRow = Job & { isNew: boolean; pubText: string; closed?: boolean; dlText: string };
type Props = { jobs: JobRow[]; total: number; page: number; pages: number; districts: string[]; q: string; type: string; district: string; sort: string; error: boolean };

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const M = "#B0006D";
const bn = (n: number) => n.toLocaleString("bn-BD");

// ফিল্টার বদলালে পেজ ১-এ ফিরে যায় (page প্যারামিটার বাদ); ডিফল্ট মান URL-এ রাখা হয় না
function href(s: { q?: string; type?: string; district?: string; sort?: string; page?: number }) {
  const p = new URLSearchParams();
  if (s.q?.trim()) p.set("q", s.q.trim());
  if (s.type && s.type !== "সব") p.set("type", s.type);
  if (s.district) p.set("district", s.district);
  if (s.sort && s.sort !== "latest") p.set("sort", s.sort);
  if (s.page && s.page > 1) p.set("page", String(s.page));
  const qs = p.toString();
  return qs ? `/jobs?${qs}` : "/jobs";
}

// রেফারেন্সের মতো: ১ ২ ৩ … শেষ › — শেষ বাটনই শেষ পেজে যায়, তাই শেষ নম্বর শুধু কাছাকাছি থাকলে দেখানো হয়
function pageList(cur: number, pages: number): (number | "…")[] {
  const set = new Set([1, cur - 1, cur, cur + 1]);
  if (cur <= 2) { set.add(2); set.add(3); }
  if (cur >= pages - 2) { set.add(pages - 2); set.add(pages - 1); set.add(pages); }
  const n = [...set].filter((x) => x >= 1 && x <= pages).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  n.forEach((x, i) => { if (i && x - n[i - 1] > 1) out.push("…"); out.push(x); });
  if (n[n.length - 1] < pages - 0 && n[n.length - 1] < pages) out.push("…");
  return out;
}

export default function JobsList({ jobs, total, page, pages, districts, q: q0, type, district, sort, error }: Props) {
  const router = useRouter();
  const [q, setQ] = useState(q0);
  const [saved, setSaved] = useState<number[]>([]);
  useEffect(() => setQ(q0), [q0]);
  useEffect(() => { try { setSaved(JSON.parse(localStorage.getItem("bnj_saved_jobs") || "[]")); } catch {} }, []);

  const go = (o: Partial<{ q: string; type: string; district: string; sort: string }>) => router.push(href({ q, type, district, sort, ...o }));
  const toggleSave = (id: number) => {
    setSaved((cur) => {
      const nx = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      try { localStorage.setItem("bnj_saved_jobs", JSON.stringify(nx)); } catch {}
      return nx;
    });
  };
  const hasFilter = !!(q0 || district || type !== "সব");
  const distOpts = district && !districts.includes(district) ? [district, ...districts] : districts;

  return (
    <>
      <div className="jp-panel">
        <span className="jp-tab">
          <svg width="22" height="22" viewBox="0 0 24 24" {...S}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>চাকরি খুঁজুন
        </span>
        <form className="jp-form" role="search" onSubmit={(e) => { e.preventDefault(); go({ q }); }}>
          <div className="jp-q">
            <svg width="22" height="22" viewBox="0 0 24 24" {...S} style={{ color: M }}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <label htmlFor="jp-q" style={{ position: "absolute", left: -9999 }}>পদ বা প্রতিষ্ঠানের নাম</label>
            <input id="jp-q" className="jp-in" type="search" enterKeyHint="search" placeholder="পদ বা প্রতিষ্ঠানের নাম লিখুন" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <button type="submit" className="jp-go"><svg width="20" height="20" viewBox="0 0 24 24" {...S}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>খুঁজুন</button>
          <div className="jp-d">
            <svg width="22" height="22" viewBox="0 0 24 24" {...S} style={{ color: M }}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
            <label htmlFor="jp-d" style={{ position: "absolute", left: -9999 }}>জেলা</label>
            <select id="jp-d" className="jp-sel" value={district} onChange={(e) => go({ district: e.target.value })}>
              <option value="">সকল জেলা</option>
              {distOpts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </form>
        <div className="jp-types">
          <span className="jp-tl"><svg width="22" height="22" viewBox="0 0 24 24" fill={M}><path d="M3 4h18l-7 8.5V20l-4-2v-5.5L3 4z" /></svg>চাকরির ধরন:</span>
          <div className="jp-pills" role="group" aria-label="চাকরির ধরন">
            {TYPES.map((t) => <button key={t} type="button" className={"jp-pill" + (t === type ? " on" : "")} aria-pressed={t === type} onClick={() => go({ type: t })}>{t}</button>)}
          </div>
        </div>
      </div>

      <div className="jp-bar">
        <span className="jp-cnt">
          <svg width="26" height="26" viewBox="0 0 24 24" {...S} style={{ color: "#8A0053" }}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></svg>
          মোট বিজ্ঞপ্তি: <b>{bn(total)}টি</b> পাওয়া গেছে
        </span>
        <label className="jp-sort">
          <svg width="20" height="20" viewBox="0 0 24 24" {...S}><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" /></svg>
          <span style={{ position: "absolute", left: -9999 }}>সাজান</span>
          <select value={sort} onChange={(e) => go({ sort: e.target.value })}>
            {SORTS.map((s) => <option key={s.k} value={s.k}>{s.l}</option>)}
          </select>
        </label>
      </div>

      <div className="jp-list">
        {jobs.map((j, i) => (
          <div key={j.id}>
            <article className="jp-card">
              <OrgLogo src={j.logo_url} org={j.org} size={52} />
              <div className="jp-body">
                {j.isNew && <span className="jp-new">নতুন</span>}
                <h2 className="jp-t"><Link href={`/jobs/${j.id}`}>{j.title}</Link></h2>
                <div className="jp-org">
                  <svg width="18" height="18" viewBox="0 0 24 24" {...S} style={{ color: M }}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                  <span>{j.org}{j.district ? <span className="loc"> · {j.district}</span> : null}</span>
                </div>
                <div className="jp-foot">
                  <div className="jp-dates">
                    {j.pubText && <span><svg width="17" height="17" viewBox="0 0 24 24" {...S} style={{ color: M }}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>প্রকাশিত: {j.pubText}</span>}
                    {j.pubText && j.dlText && <i className="jp-sep" />}
                    {j.dlText && <span className={j.closed ? "dl-off" : "dl-on"}><svg width="17" height="17" viewBox="0 0 24 24" {...S} style={{ color: "currentColor" }}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{j.closed ? "আবেদনের সময় শেষ" : `আবেদনের শেষ তারিখ: ${j.dlText}`}</span>}
                  </div>
                  <div className="jp-act">
                    <ShareBar path={`/jobs/${j.id}`} title={j.title} variant="compact" />
                    <Link href={`/jobs/${j.id}`} className="jp-more">বিস্তারিত দেখুন <svg width="18" height="18" viewBox="0 0 24 24" {...S}><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
                  </div>
                </div>
              </div>
              <button type="button" className="jp-bm" aria-pressed={saved.includes(j.id)} aria-label={saved.includes(j.id) ? "সংরক্ষণ বাতিল" : "সংরক্ষণ করুন"} onClick={() => toggleSave(j.id)}>
                <svg width="26" height="26" viewBox="0 0 24 24" {...S} fill={saved.includes(j.id) ? "currentColor" : "none"}><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /></svg>
              </button>
            </article>
            {i === 2 && <div style={{ margin: "6px 0 18px" }}><AdSlot position="list_inline" /></div>}
          </div>
        ))}

        {jobs.length === 0 && (
          <div className="jp-empty">
            <span className="big">{error ? "⚠️" : "🔎"}</span>
            {error ? "বিজ্ঞপ্তি লোড করা যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করুন।"
              : hasFilter ? <>কোনো বিজ্ঞপ্তি পাওয়া যায়নি। অন্য শব্দ বা ফিল্টার চেষ্টা করুন। <Link href="/jobs">সব ফিল্টার মুছুন</Link></>
              : "এখনো কোনো বিজ্ঞপ্তি যোগ করা হয়নি।"}
          </div>
        )}

        {pages > 1 && (
          <nav className="jp-pg" aria-label="পেজ নেভিগেশন">
            {page > 1 ? <Link href={href({ q: q0, type, district, sort, page: page - 1 })} aria-label="আগের পেজ" rel="prev">‹</Link> : <span className="dis" aria-hidden="true">‹</span>}
            {pageList(page, pages).map((p, i) => p === "…"
              ? <span key={"d" + i} className="dot">…</span>
              : <Link key={p} href={href({ q: q0, type, district, sort, page: p })} className={p === page ? "on" : ""} aria-current={p === page ? "page" : undefined}>{bn(p)}</Link>)}
            {page < pages ? <Link href={href({ q: q0, type, district, sort, page: pages })} className="nx" aria-label="শেষ পেজ">শেষ ›</Link> : <span className="dis">শেষ ›</span>}
          </nav>
        )}
      </div>
    </>
  );
}
