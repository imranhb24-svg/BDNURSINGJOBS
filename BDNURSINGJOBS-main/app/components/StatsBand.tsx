"use client";
import { useEffect, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";

const bn = (n: number) => n.toLocaleString("bn-BD");

// আসল সংখ্যা: CV-র সংখ্যা অ্যাডমিন থেকে, ভিজিট ডাটাবেসে গোনা হয়। শূন্য হলে দেখানো হয় না।
export default function StatsBand({ cv }: { cv: number }) {
  const [visits, setVisits] = useState(0);
  useEffect(() => {
    // একই ব্রাউজারকে দিনে একবার গোনা হয়
    const today = new Date().toISOString().slice(0, 10);
    let isNew = true;
    try { isNew = localStorage.getItem("visit-day") !== today; } catch {}
    fetch(`${sbUrl}/rest/v1/rpc/site_visit`, {
      method: "POST",
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_new: isNew }),
    })
      .then((r) => (r.ok ? r.json() : 0))
      .then((n) => {
        if (!n) return;
        setVisits(Number(n));
        try { localStorage.setItem("visit-day", today); } catch {}
      })
      .catch(() => {});
  }, []);

  const items = [
    { n: cv, l: "জন আমাদের থেকে CV বানিয়েছেন", d: "M6 3h9l4 4v14H6zM9 12h7M9 16h7" },
    { n: visits, l: "বার ভিজিট হয়েছে", d: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" },
  ].filter((x) => x.n > 0);
  if (!items.length) return null;
  return (
    <section className="wrap" style={{ paddingTop: 10 }}>
      <div className="xstats" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((s) => (
          <div key={s.l} className="xstc">
            <span className="ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={s.d} /></svg></span>
            <b>{bn(s.n)}</b><span>{s.l}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
