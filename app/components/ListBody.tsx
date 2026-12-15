"use client";
import { Fragment, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import ShareBar from "./ShareBar";

export type ListItem = { title: string; date: string; tag?: string; href?: string; share?: string };
const STEP = 15;

export default function ListBody({ items, ad, label }: { items: ListItem[]; ad?: ReactNode; label: string }) {
  const [q, setQ] = useState("");
  const [n, setN] = useState(STEP);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? items.filter((i) => i.title.toLowerCase().includes(t)) : items;
  }, [items, q]);
  const shown = list.slice(0, n);
  return (
    <div className="lb">
      {items.length > 0 && (
        <div className="lb-search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(STEP); }} placeholder={`${label} খুঁজুন...`} aria-label={`${label} খুঁজুন`} />
        </div>
      )}
      {items.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখনো কিছু যোগ করা হয়নি।</div>}
      {items.length > 0 && list.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>কোনো ফলাফল পাওয়া যায়নি।</div>}
      {shown.map((it, i) => (
        <Fragment key={i}>
          <div className="lc">
            <Link href={it.href ?? "#"} className="lc-a">
              <span className="lc-ic" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></svg>
              </span>
              <span className="lc-t">
                <b className="hl">{it.title}</b>
                <span className="lc-m">{it.tag && <span className="tg">{it.tag}</span>}<span className="mu">{it.date}</span></span>
              </span>
              <span className="lc-go" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
            </Link>
            {it.share && <ShareBar path={it.share} title={it.title} variant="compact" />}
          </div>
          {i === 3 && ad && <div style={{ margin: "12px 0" }}>{ad}</div>}
        </Fragment>
      ))}
      {list.length > n && <div style={{ textAlign: "center", marginTop: 14 }}><button type="button" className="btno" onClick={() => setN(n + STEP)}>আরও দেখুন</button></div>}
    </div>
  );
}
