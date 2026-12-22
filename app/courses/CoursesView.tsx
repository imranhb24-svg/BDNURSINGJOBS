"use client";
import { useState } from "react";
import Link from "next/link";
import NewsImage from "../components/NewsImage";

export type CourseRow = { id: number | string; title: string; summary?: string | null; image_url?: string | null; category?: string | null };
const CATS = ["কোর্স", "স্টাডি নোট", "লার্নিং ম্যাটেরিয়াল"];

const ICONS = ["M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5", "M6 3h9l4 4v14H6zM9 12h7M9 16h7", "M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"];

export default function CoursesView({ rows }: { rows: CourseRow[] }) {
  const [cat, setCat] = useState<string | null>(null);
  const shown = rows.filter((r) => !cat || (r.category || "কোর্স") === cat);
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
          {shown.map((r) => (
            <Link key={r.id} href={`/courses/${r.id}`} className="crs">
              <span className="ci"><NewsImage src={r.image_url} alt={r.title} loading="lazy" fallbackClassName="ncph" markWidth={36} /></span>
              <span className="cb"><b className="hl">{r.title}</b>{r.summary && <p>{r.summary}</p>}</span>
              <span className="cbtn">বিস্তারিত দেখুন →</span>
            </Link>
          ))}
        </>
      )}
    </>
  );
}
