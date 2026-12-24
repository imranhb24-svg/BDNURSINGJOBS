import Link from "next/link";
import NewsImage from "./NewsImage";
import ShareBar from "./ShareBar";

// ছবি বাঁয়ে, ব্যাজ ও চওড়া বাটনসহ কার্ড
export default function MediaCard({ href, img, title, badges, desc, btn }: { href: string; img?: string | null; title: string; badges?: string | null; desc?: string | null; btn: string }) {
  const all = (badges || "").split(",").map((b) => b.trim()).filter(Boolean);
  const popular = all.find((b) => /^popular|^জনপ্রিয়/i.test(b));
  return (
    <article className="mc">
      <Link href={href} className="mc-img" tabIndex={-1} aria-hidden="true">
        <NewsImage src={img} alt={title} loading="lazy" fallbackClassName="ncph" markWidth={40} />
        {popular && <span className="mc-pop">{popular} ★</span>}
      </Link>
      <div className="mc-main">
        <Link href={href} className="mc-t">{title}</Link>
        {all.length > (popular ? 1 : 0) && <span className="mc-badges">{all.filter((b) => b !== popular).map((b) => <span key={b}>{b}</span>)}</span>}
        {desc && <p>{desc}</p>}
        <span className="mc-act">
          <Link href={href} className="mc-btn">{btn} →</Link>
          <ShareBar path={href} title={title} variant="compact" />
        </span>
      </div>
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
