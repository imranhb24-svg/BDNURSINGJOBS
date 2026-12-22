"use client";
import { useEffect, useRef, useState } from "react";

const HOSP = /হাসপাতাল|মেডিকেল|ক্লিনিক|স্বাস্থ্য|ইনস্টিটিউট|hospital|medical|clinic|health|institute|nursing/i;

// প্রতিষ্ঠানের লোগো (logo_url) — না থাকলে বা লোড না হলে হাসপাতাল/ব্রিফকেস আইকন
export default function OrgLogo({ src, org = "", size = 52, round = false }: { src?: string | null; org?: string; size?: number; round?: boolean }) {
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setBad(true);
  }, [src]);
  const radius = round ? "50%" : 14;
  const box: React.CSSProperties = { width: size, height: size, flex: `0 0 ${size}px`, borderRadius: radius };
  if (src && !bad) {
    return (
      <span className="olg has" style={box}>
        <img ref={ref} src={src} alt={org} loading="lazy" onError={() => setBad(true)} />
      </span>
    );
  }
  const hospital = HOSP.test(org);
  return (
    <span className="olg" style={box} aria-hidden="true">
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {hospital
          ? <><path d="M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16M2 21h20" /><path d="M12 8v6M9 11h6" /><path d="M10 21v-3h4v3" /></>
          : <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>}
      </svg>
    </span>
  );
}
