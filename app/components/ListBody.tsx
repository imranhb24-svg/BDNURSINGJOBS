"use client";
import { Fragment, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import ShareBar from "./ShareBar";
import "./rowcard.css";

export type ListItem = { title: string; date: string; tag?: string; href?: string; share?: string };
const STEP = 15;

export type Chip = { label: string; kw: string };

export default function ListBody({ items, ad, label, chips, heading, emptyTitle, emptyText }: { items: ListItem[]; ad?: ReactNode; label: string; chips?: Chip[]; heading?: string; emptyTitle?: string; emptyText?: string }) {
  const [q, setQ] = useState("");
  const [chip, setChip] = useState<string | null>(null);
  const [n, setN] = useState(STEP);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const base = chip ? items.filter((i) => i.title.includes(chip)) : items;
    return t ? base.filter((i) => i.title.toLowerCase().includes(t)) : base;
  }, [items, q, chip]);
  const shown = list.slice(0, n);
  return (
    <div className="lb">
      {chips && chips.length > 0 && (
        <div className="chipbar" role="group" aria-label="ফিল্টার">
          <button type="button" aria-pressed={chip === null} onClick={() => { setChip(null); setN(STEP); }}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>সব {label}</button>
          {chips.map((c, i) => (
            <button key={c.kw} type="button" aria-pressed={chip === c.kw} onClick={() => { setChip(chip === c.kw ? null : c.kw); setN(STEP); }}>
              {i === 0
                ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" /></svg>
                : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5" /></svg>}
              {c.label}
            </button>
          ))}
        </div>
      )}
      {items.length === 0 && emptyTitle && (
        <div className="emp">
          <div className="big" aria-hidden="true"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" /></svg></div>
          <h2 className="hl">{emptyTitle}</h2>
          <p>{emptyText}</p>
        </div>
      )}
      {items.length > 0 && heading && <h2 className="sech hl"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 7a7 7 0 0 1 0 10" /></svg>{heading}</h2>}
      {items.length > 8 && (
        <div className="lb-search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(STEP); }} placeholder={`${label} খুঁজুন...`} aria-label={`${label} খুঁজুন`} />
        </div>
      )}
      {items.length === 0 && !emptyTitle && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখনো কিছু যোগ করা হয়নি।</div>}
      {items.length > 0 && list.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>কোনো ফলাফল পাওয়া যায়নি।</div>}
      {shown.map((it, i) => (
        <Fragment key={i}>
          <div className="xr lc" style={{ marginBottom: 9 }}>
            <span className={`xr-book c${i % 3}`} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2 5q5-2 9 1v14q-4-3-9-1zM22 5q-5-2-9 1v14q4-3 9-1z" /></svg></span>
            <span className="xr-main">
              <Link href={it.href ?? "#"}><b>{it.title}</b></Link>
              <small>{it.tag ? `${it.tag} | ` : ""}{it.date}</small>
            </span>
            <Link href={it.href ?? "#"} className="xr-go">▶ দেখুন</Link>
            {it.share && <ShareBar path={it.share} title={it.title} variant="compact" />}
          </div>
          {i === 3 && ad && <div style={{ margin: "12px 0" }}>{ad}</div>}
        </Fragment>
      ))}
      {list.length > n && <div style={{ textAlign: "center", marginTop: 14 }}><button type="button" className="btno" onClick={() => setN(n + STEP)}>আরও দেখুন</button></div>}
    </div>
  );
}
