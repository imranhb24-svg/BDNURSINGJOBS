"use client";
import { useEffect, useRef, useState } from "react";
import { MARK_WHITE } from "./logoData";

// শিরোনামের শব্দ দেখে ইলাস্ট্রেশন বাছাই (উপরের বিষয় আগে মেলে)
const TOPICS = [
  { re: /মিডওয়াইফ|প্রসূতি|midwi|obstet/i, d: "M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 12c2-3 10-3 12 0l-2 8c-2 2-6 2-8 0zM8 14l8 5", from: "#7A1048", to: "#D9559A" },
  { re: /শিশু|পেডিয়াট্রিক|pediatric|paediatric|neonat|nicu/i, d: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 10h.01M15 10h.01M8.5 14.5c2 2 5 2 7 0M12 3c-2 2 0 4 2 2", from: "#155E75", to: "#2AA5C0" },
  { re: /বেতন|salary|ভাতা|টাকা/i, d: "M3 6h18v12H3zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 9h.01M18 15h.01", from: "#0B5D3B", to: "#2BAE73" },
  { re: /পরীক্ষা|ফলাফল|রেজাল্ট|প্রস্তুতি|mcq|exam|result/i, d: "M8 4H5v17h14V4h-3M8 2h8v4H8zM8 11l2 2 4-4M8 17h8", from: "#3B1E91", to: "#8B3FD9" },
  { re: /abbreviation|ওষুধ|ঔষধ|ফার্মা|pharma|drug|medicine|dose/i, d: "M10 21a5 5 0 0 1-7-7L14 3a5 5 0 0 1 7 7zM8.5 8.5l7 7", from: "#5B1A70", to: "#B044C4" },
  { re: /icu|ccu|ctvs|cardiac|হার্ট|হৃদ|critical|emergency|ইমার্জেন্সি/i, d: "M12 21s-9-5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 12-9 12zM5 12h4l2-3 2 6 2-3h4", from: "#8A1029", to: "#D93D5A" },
  { re: /ভর্তি|শিক্ষা|কোর্স|কলেজ|প্রশিক্ষণ|course|admission|study/i, d: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6", from: "#10306B", to: "#3B7BE0" },
  { re: /সরকার|মন্ত্রী|মন্ত্রণালয়|অধিদপ্তর|bpsc|বিপিএসসি|government/i, d: "M3 9l9-6 9 6zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18", from: "#064E5B", to: "#12939F" },
  { re: /সুপারভাইজার|ইনচার্জ|ম্যানেজার|supervisor|manager|incharge/i, d: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 0 1 0 7M18 14c3 1 4 4 4 7", from: "#7C3F00", to: "#D9871F" },
  { re: /নিয়োগ|চাকরি|পদে|job|career|ক্যারিয়ার|hospital|হাসপাতাল/i, d: "M3 8h18v12H3zM9 8V5h6v3M12 11v6M9 14h6", from: "#5A0036", to: "#C0107A" },
];
const DEFAULT_TOPIC = { d: "M5 3v6a5 5 0 0 0 10 0V3M10 14v2a5 5 0 0 0 10 0v-2M20 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", from: "#6B0044", to: "#B0006D" };

// নিউজ/আর্টিকেলের ছবি লোড না হলে ব্র্যান্ডেড ব্যানার দেখায়
export default function NewsImage({
  src, alt = "", className, style, fallbackClassName, fallbackStyle, markWidth = 54, loading,
}: {
  src?: string | null; alt?: string; className?: string; style?: React.CSSProperties;
  fallbackClassName?: string; fallbackStyle?: React.CSSProperties; markWidth?: number; loading?: "lazy" | "eager";
}) {
  const [bad, setBad] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    setBad(!src);
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setBad(true);
  }, [src]);
  if (bad) {
    // ছবি আপলোড না করলে শিরোনামের বিষয় অনুযায়ী কভার নিজে থেকে তৈরি হয়
    const topic = TOPICS.find((t) => t.re.test(alt)) ?? DEFAULT_TOPIC;
    const big = markWidth >= 50;
    return (
      <span className={fallbackClassName ?? className} style={{ ...style, ...fallbackStyle, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: big ? 8 : 0, padding: big ? 14 : 4, boxSizing: "border-box", overflow: "hidden", textAlign: "center", background: `linear-gradient(135deg, ${topic.from}, ${topic.to})`, color: "#fff" }} role="img" aria-label={alt || "BD Nursing Jobs"}>
        <svg viewBox="0 0 48 48" style={{ flex: "0 1 auto", width: big ? 110 : "88%", height: big ? 110 : "88%", minHeight: 0 }} aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#fff" opacity=".12" />
          <circle cx="24" cy="24" r="16" fill="#fff" />
          <circle cx="41" cy="9" r="3" fill="#fff" opacity=".45" />
          <circle cx="6" cy="38" r="2" fill="#fff" opacity=".45" />
          <path transform="translate(12 12)" d={topic.d} fill="none" stroke={topic.from} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {big && <span style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{alt}</span>}
        {big && <img src={MARK_WHITE} alt="" style={{ width: 22, height: "auto" }} />}
      </span>
    );
  }
  return <img ref={ref} src={src!} alt={alt} className={className} style={style} loading={loading} onError={() => setBad(true)} />;
}
