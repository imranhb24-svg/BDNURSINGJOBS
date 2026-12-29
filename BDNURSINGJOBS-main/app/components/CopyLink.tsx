"use client";
import { useRef, useState } from "react";

// যেকোনো আইটেমের শেয়ারযোগ্য লিংক কপি করার বোতাম। path যেমন: /jobs?id=5
export default function CopyLink({ path, icon = false, label = "লিংক কপি করুন" }: { path: string; icon?: boolean; label?: string }) {
  const [shown, setShown] = useState(false);
  const timer = useRef<any>(null);

  async function copy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = /^https?:/.test(path) ? path : `${window.location.origin}${path}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    setShown(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), 1900);
  }

  return (
    <>
      <button type="button" className={icon ? "cpl ic" : "cpl"} onClick={copy} aria-label="লিংক কপি করুন" title="লিংক কপি করুন">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
          <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
        </svg>
        {!icon && <span>{label}</span>}
      </button>
      {shown && <div className="cpt" role="status" aria-live="polite">লিংক কপি হয়েছে!</div>}
    </>
  );
}
