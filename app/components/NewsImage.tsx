"use client";
import { useEffect, useRef, useState } from "react";
import { MARK_WHITE } from "./logoData";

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
    return (
      <span className={fallbackClassName ?? className} style={{ ...style, ...fallbackStyle, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6, background: "#F3EDF1", color: "#B0006D" }} role="img" aria-label={alt || "BD Nursing Jobs"}>
        <img src={MARK_WHITE} alt="" style={{ width: markWidth, height: "auto", padding: markWidth * 0.18, borderRadius: 14, background: "#B0006D", boxSizing: "content-box" }} />
        {markWidth >= 60 && <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.9 }}>BD Nursing Jobs</span>}
      </span>
    );
  }
  return <img ref={ref} src={src!} alt={alt} className={className} style={style} loading={loading} onError={() => setBad(true)} />;
}
