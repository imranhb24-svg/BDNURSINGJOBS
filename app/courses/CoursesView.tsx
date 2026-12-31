"use client";
import { useState } from "react";
import MediaCard, { EndBanner } from "../components/MediaCard";

export type CourseRow = { id: number | string; title: string; summary?: string | null; image_url?: string | null; category?: string | null; badges?: string | null };
const CATS = ["নার্সিং কোর্স", "MCQ", "স্টাডি নোট", "অনলাইন কোর্স"];

const ICONS = ["M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2M20 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M4 4h16v16H4zM8 12l3 3 5-6", "M6 3h9l4 4v14H6zM9 12h7M9 16h7", "M3 5h18v14H3zM10 9l5 3-5 3z"];

export default function CoursesView({ rows }: { rows: CourseRow[] }) {
  const [cat, setCat] = useState<string | null>(null);
  const shown = rows.filter((r) => !cat || (r.category || CATS[0]) === cat);
  return (
    <>
      <div className="chipbar" role="group" aria-label="ধরন">
        <button type="button" aria-pressed={cat === null} onClick={() => setCat(null)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>সব কোর্স</button>
        {CATS.map((c, i) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[i]} /></svg>{c}</button>)}
      </div>
      {rows.length === 0 && (
        <div className="emp">
          <div className="big" aria-hidden="true"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 3 9 3 12 0v-5" /></svg></div>
          <h2 className="hl" style={{ color: "#2A1E27" }}>শীঘ্রই আসছে</h2>
          <p>কোর্স চালু হলে এখানে জানানো হবে।</p>
        </div>
      )}
      {rows.length > 0 && shown.length === 0 && <div className="emp"><p>এই ধরনে এখনো কিছু যোগ হয়নি। শীঘ্রই আসছে।</p></div>}
      {shown.length > 0 && (
        <>
          <h2 className="sech hl"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" /></svg>জনপ্রিয় কোর্স</h2>
          <div className="mc-list crs">
            <style>{`
.crs .xr{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;background:#FCE4F1;border:1px solid #EFB0D6;border-radius:22px;padding:16px}
.crs .xr-main{display:contents}
.crs .xr-book{grid-area:1/1;width:44px;height:52px;min-height:0}
.crs .xr-book>svg{display:none}.crs .xr-book:has(>svg){background:none}.crs .xr-book:has(>svg)::after{content:"📕";font-size:36px}
.crs .xr-main>a{grid-area:1/2/2/4}
.crs .xr-main>small{grid-column:1/-1}
.crs .xr-go{grid-column:1/3;justify-content:center;text-align:center;border-radius:999px;padding:12px;background:#A80A6E;color:#fff}
.crs .xr>:last-child{grid-column:3;margin:0}
            `}</style>
            {shown.map((r) => <MediaCard key={r.id} href={`/courses/${r.id}`} img={r.image_url} title={r.title} badges={r.badges} desc={r.summary} btn="এনরোল করুন" />)}
          </div>
          <EndBanner href="/exam-preparation" btn="পরীক্ষা দিন" />
        </>
      )}
    </>
  );
}
