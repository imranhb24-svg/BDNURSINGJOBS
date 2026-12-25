"use client";
import { useEffect, useRef, useState } from "react";
import { MARK_WHITE } from "./logoData";

const TOPICS = [
  { kws: ["পরীক্ষা", "ফলাফল", "রেজাল্ট", "প্রস্তুতি"], d: "M6 3h12v18H6zM9 8h6M9 12h6M9 16l1.5 1.5L14 15", from: "#4B1D6B", to: "#B0006D" },
  { kws: ["ভর্তি", "শিক্ষা", "কোর্স", "কলেজ"], d: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5", from: "#173B72", to: "#8A0053" },
  { kws: ["নিয়োগ", "চাকরি", "পদ"], d: "M3 8h18v12H3zM9 8V5h6v3M3 13h18", from: "#5A0036", to: "#D0208A" },
  { kws: [], d: "M12 20s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.4-8 11-8 11zM12 9v6M9 12h6", from: "#6B0044", to: "#B0006D" },
];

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
    const topic = TOPICS.find((t) => t.kws.some((k) => alt.includes(k))) ?? TOPICS[TOPICS.length - 1];
    const big = markWidth >= 50;
    return (
      <span className={fallbackClassName ?? className} style={{ ...style, ...fallbackStyle, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: big ? 8 : 0, padding: big ? 14 : 4, boxSizing: "border-box", overflow: "hidden", textAlign: "center", background: `linear-gradient(135deg, ${topic.from}, ${topic.to})`, color: "#fff" }} role="img" aria-label={alt || "BD Nursing Jobs"}>
        <svg width={big ? 44 : "72%"} height={big ? 44 : "72%"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={big ? 1.6 : 1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "0 0 auto" }}><path d={big ? topic.d : "M12 7C9 5 6 5 3 6v13c3-1 6-1 9 1 3-2 6-2 9-1V6c-3-1-6-1-9 1zM12 7v13M6 10h3M6 13h3M16.5 9v5M14 11.5h5"} /></svg>
        {big && <span aria-hidden="true" style={{ position: "absolute", right: -30, bottom: -40, width: 150, height: 150, borderRadius: "50%", border: "22px solid rgba(255,255,255,.09)" }} />}
        {big && <span style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{alt}</span>}
        {big && <img src={MARK_WHITE} alt="" style={{ width: 22, height: "auto" }} />}
      </span>
    );
  }
  return <img ref={ref} src={src!} alt={alt} className={className} style={style} loading={loading} onError={() => setBad(true)} />;
}
