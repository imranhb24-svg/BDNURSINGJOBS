import Link from "next/link";
import NewsImage from "./NewsImage";
import ShareBar from "./ShareBar";
import "./rowcard.css";

const BOOK = "M2 5q5-2 9 1v14q-4-3-9-1zM22 5q-5-2-9 1v14q4-3 9-1z";

// ছবি বাঁয়ে, ব্যাজ ও চওড়া বাটনসহ কার্ড
export default function MediaCard({ href, img, title, badges, desc, btn, icon }: { href: string; img?: string | null; title: string; badges?: string | null; desc?: string | null; btn: string; icon?: string }) {
  const all = (badges || "").split(",").map((b) => b.trim()).filter(Boolean);
  const popular = all.find((b) => /^popular|^জনপ্রিয়/i.test(b));
  // "/art/" ছবি থাকলে বা ছবি না থাকলে রঙিন ঘরে আইকন দেখানো হয়
  const photo = img && !img.startsWith("/art/") ? img : null;
  const color = (href.length + (href.charCodeAt(href.length - 1) || 0)) % 3;
  return (
    <article className="xr">
      <Link href={href} className={`xr-book c${color}`} tabIndex={-1} aria-hidden="true">
        {photo ? <NewsImage src={photo} alt={title} loading="lazy" fallbackClassName="ncph" markWidth={30} /> : <svg viewBox="0 0 24 24"><path d={icon || BOOK} /></svg>}
      </Link>
      <span className="xr-main">
        <Link href={href}><b>{title}</b></Link>
        {desc && <small>{desc}</small>}
        {all.length > 0 && <small>{popular ? "★ " : ""}{all.join(" | ")}</small>}
      </span>
      <Link href={href} className="xr-go">▶ {btn}</Link>
      <ShareBar path={href} title={title} variant="compact" />
    </article>
  );
}

export function EndBanner({ href, btn }: { href: string; btn: string }) {
  return (
    <div className="mc-end">
      <span>শেখা হোক সহজ, প্রস্তুতি হোক আরও ভালো<br />BDNursingJobs-এর সাথে থাকুন!</span>
      <Link href={href}>{btn} →</Link>
    </div>
  );
}
