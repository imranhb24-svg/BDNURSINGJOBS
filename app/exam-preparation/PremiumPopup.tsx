"use client";
import { useEffect, useState } from "react";
import { rpc, bn } from "../lib/mcq";
import "./popup.css";

const ICON = {
  db: "M4 5c0-4 16-4 16 0s-16 4-16 0zm0 3c3 3 13 3 16 0v4c0 4-16 4-16 0zm0 7c3 3 13 3 16 0v4c0 4-16 4-16 0z",
  inf: "M7 7c2 0 3.500 1.500 5 3 1.500-1.500 3-3 5-3a5 5 0 010 10c-2 0-3.500-1.500-5-3-1.500 1.500-3 3-5 3A5 5 0 017 7zm0 3a2 2 0 000 4c1 0 2-1 3-2-1-1-2-2-3-2zm10 0c-1 0-2 1-3 2 1 1 2 2 3 2a2 2 0 000-4z",
  book: "M2 4c4-1 7 0 9 2v15c-2-2-5-2-9-1zm20 0c-4-1-7 0-9 2v15c2-2 5-2 9-1z",
  tune: "M3 5h9V3h3v2h6v2h-6v2h-3V7H3zm0 6h3V9h3v6H6v-2H3zm8 0h10v2H11zm-8 6h11v-2h3v2h4v2h-4v2h-3v-2H3z",
  chart: "M4 14h4v7H4zm6-3h4v10h-4zm6-3h4v13h-4zM3 10l7-6 3 2 5-4h-3V1h7v7h-2V4l-7 5-3-2-6 5z",
  time: "M13 3a9 9 0 11-8.500 12h2.200A7 7 0 1013 5a7 7 0 00-5 2l3 3H3V2l3.500 3.500A9 9 0 0113 3zm-1 4h2v5l4 2-1 2-5-3z",
};
const PERKS = [
  ["db", "", "বড় প্রশ্নব্যাংক থেকে অনুশীলন"],
  ["inf", "আনলিমিটেড পরীক্ষা", "কোনো দৈনিক সীমাবদ্ধতা নেই"],
  ["book", "বিষয় ও টপিক নির্বাচন", "নিজের প্রয়োজন অনুযায়ী পরীক্ষা"],
  ["tune", "কাস্টম পরীক্ষা", "প্রশ্নসংখ্যা ও সময় নিজেই নির্ধারণ"],
  ["chart", "বিস্তারিত ফলাফল", "নম্বর, সঠিক ও ভুল উত্তরের বিশ্লেষণ"],
  ["time", "পরীক্ষার ইতিহাস", "আগের পরীক্ষার ফলাফল সংরক্ষণ"],
] as const;

export default function PremiumPopup() {
  const [show, setShow] = useState(false);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const on = () => {
      setShow(true);
      // প্রশ্নসংখ্যা ব্যাংকের আসল হিসাব থেকে আসে
      rpc<{ total: number }[]>("mcq_bank_counts", {}).then((r) => setTotal(r.reduce((n, x) => n + Number(x.total), 0))).catch(() => {});
    };
    window.addEventListener("bnj-premium", on);
    return () => window.removeEventListener("bnj-premium", on);
  }, []);
  if (!show) return null;
  return (
    <div className="pp" role="dialog" aria-modal="true" aria-label="Premium Membership">
      <div className="pp-box">
        <div className="pp-head">
          <span className="pp-crown">👑</span>
          <div>
            <b>Premium Membership</b>
            <strong>স্মার্ট প্রস্তুতি, আত্মবিশ্বাসী ক্যারিয়ার!</strong>
            <small>আপনার প্রস্তুতিকে নিয়ে যান পরবর্তী ধাপে</small>
          </div>
          <button aria-label="বন্ধ করুন" onClick={() => setShow(false)}>✕</button>
        </div>
        <h3>Premium-এ যা যা পাবেন</h3>
        <div className="pp-grid">
          {PERKS.map(([i, t, s]) => (
            <div key={s}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={ICON[i]} /></svg>
              <span><b>{t || (total ? `${bn(total)}+ MCQ প্রশ্ন` : "MCQ প্রশ্নব্যাংক")}</b><small>{s}</small></span>
            </div>
          ))}
        </div>
        <p>মাত্র <em>৳২০</em> / ৭ দিন</p>
        <a href="/account?pay=1">👑 প্রিমিয়াম নিন</a>
        <button className="pp-later" onClick={() => setShow(false)}>পরে চেষ্টা করুন</button>
      </div>
    </div>
  );
}
