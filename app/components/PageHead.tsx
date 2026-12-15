import Link from "next/link";
import { sbGet } from "../lib/supabase";
import { safeHref } from "../lib/settings";

export type HeadKind = "career" | "result" | "jobs" | "exam" | "course" | "news" | "article" | "cv" | "info";

// crumb → ছবির ধরন (নতুন prop না দিলেও সব পেজে মানানসই ছবি আসে)
const BY_CRUMB: Record<string, HeadKind> = {
  "ক্যারিয়ার": "career", "CV সার্ভিস": "cv", "রেজাল্ট": "result", "চাকরি": "jobs",
  "পরীক্ষার প্রস্তুতি": "exam", "অনলাইন কোর্স": "course", "নিউজ": "news", "আর্টিকেল": "article",
};

async function heroPhoto(k: HeadKind): Promise<string> {
  const rows = await sbGet<{ value: Record<string, unknown> }>("site_settings", "key=eq.pageimg&select=value");
  const v = rows[0]?.value?.[k];
  return typeof v === "string" ? safeHref(v) : "";
}

export default async function PageHead({ title, crumb, intro, kind }: { title: string; crumb: string; intro?: string; kind?: HeadKind }) {
  const k: HeadKind = kind ?? BY_CRUMB[crumb] ?? "info";
  const photo = await heroPhoto(k);
  return (
    <section className={photo ? "pagehead hp" : "pagehead"}>
      {photo && <div className="ph-photo"><img src={photo} alt="" loading="eager" decoding="async" /></div>}
      <div className="wrap">
        <div className="ph-txt">
          <nav className="crumb" aria-label="breadcrumb"><Link href="/">হোম</Link> <span aria-hidden="true">›</span> {crumb}</nav>
          <h1>{title}</h1>
          {intro && <p className="ph-intro">{intro}</p>}
          <i className="ph-line" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
