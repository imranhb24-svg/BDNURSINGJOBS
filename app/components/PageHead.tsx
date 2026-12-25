import Link from "next/link";
import { sbGet } from "../lib/supabase";
import { safeHref } from "../lib/settings";

export type HeadKind = "career" | "result" | "jobs" | "exam" | "course" | "news" | "article" | "cv" | "info";

// crumb → ছবির ধরন (নতুন prop না দিলেও সব পেজে মানানসই ছবি আসে)
const BY_CRUMB: Record<string, HeadKind> = {
  "ক্যারিয়ার": "career", "CV সার্ভিস": "cv", "রেজাল্ট": "result", "ফলাফল": "result", "কোর্স": "course", "চাকরি": "jobs",
  "পরীক্ষার প্রস্তুতি": "exam", "অনলাইন কোর্স": "course", "নিউজ": "news", "আর্টিকেল": "article",
};

const DEFAULT_IMG: Partial<Record<HeadKind, string>> = {
  jobs: "/hero/jobs.jpg", exam: "/hero/exam.jpg", news: "/hero/news.jpg",
  result: "/hero/result.jpg", course: "/hero/course.jpg", career: "/hero/career.jpg",
};

// যে পাতার আলাদা ছবি নেই, তার নিজস্ব ইলাস্ট্রেশন
const PAGE_ART: Record<string, string> = {
  "CV সার্ভিস": "cv",
  "আর্টিকেল": "article",
  "সার্চ": "search",
  "আমাদের সম্পর্কে": "about",
  "যোগাযোগ": "contact",
  "প্রাইভেসি পলিসি": "privacy",
  "শর্তাবলী": "terms",
  "ডিসক্লেইমার": "disclaimer",
  "কুকি নীতি": "cookies",
};

async function heroPhoto(k: HeadKind, crumb: string): Promise<string> {
  const rows = await sbGet<{ value: Record<string, unknown> }>("site_settings", "key=eq.pageimg&select=value");
  const v = rows[0]?.value?.[k];
  const uploaded = typeof v === "string" ? safeHref(v) : "";
  const art = PAGE_ART[crumb] ? `/art/${PAGE_ART[crumb]}.svg` : "";
  return uploaded || art || DEFAULT_IMG[k] || "";
}

const NewsIc = () => (
  <svg className="ph-ic" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="15" height="16" rx="2" /><path d="M18 8h2a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2M6.5 8h8v4h-8zM6.5 15h8M6.5 17.5h5" /></svg>
);

export default async function PageHead({ title, crumb, intro, kind, light, center }: { title: string; crumb: string; intro?: string; kind?: HeadKind; light?: boolean; center?: boolean }) {
  const k: HeadKind = kind ?? BY_CRUMB[crumb] ?? "info";
  const photo = await heroPhoto(k, crumb);
  return (
    <>
      <section className={`pagehead${photo ? " hp" : ""}${light ? " light" : ""}${center ? " center" : ""}`}>
        {photo && <div className="ph-photo"><img src={photo} alt="" loading="eager" decoding="async" /></div>}
        <div className="wrap">
          <div className="ph-row">
            {k === "news" && !light && <NewsIc />}
            <div className="ph-txt">
              {!light && !center && <nav className="crumb" aria-label="breadcrumb"><Link href="/">হোম</Link> <span aria-hidden="true">›</span> {crumb}</nav>}
              <h1>{title}</h1>
              {intro && <p className="ph-intro">{intro}</p>}
              <i className="ph-line" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>
      {light && (
        <div className="wrap">
          <nav className="crumbpill" aria-label="breadcrumb">
            <Link href="/" aria-label="হোম"><svg width="20" height="20" viewBox="0 0 24 24" fill="#B0006D" aria-hidden="true"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z" /></svg></Link>
            <span aria-hidden="true">›</span><span>{crumb}</span>
          </nav>
        </div>
      )}
    </>
  );
}
