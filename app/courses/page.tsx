import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "../lib/seo";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import NewsImage from "../components/NewsImage";
import { sbGet, type Row } from "../lib/supabase";

export const dynamic = "force-dynamic";
const base: Metadata = { title: "অনলাইন কোর্স | Bdnursingjobs", description: "নার্সদের দক্ষতা বাড়ানোর কোর্স, স্টাডি নোট ও লার্নিং ম্যাটেরিয়াল।" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/courses", base); }

type C = Row & { category?: string | null; is_featured?: boolean };

export default async function Page() {
  const rows = await sbGet<C>("courses", "is_published=eq.true&order=is_featured.desc,created_at.desc");
  const cats = Array.from(new Set(rows.map((r) => r.category || "কোর্স")));
  return (
    <SiteShell>
      <PageHead title="অনলাইন কোর্স" crumb="অনলাইন কোর্স" intro="কোর্স, স্টাডি নোট ও লার্নিং ম্যাটেরিয়াল এক জায়গায়।" kind="course" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        {rows.length === 0 ? (
          <div className="panel xsoonbox">
            <div className="big" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 3 9 3 12 0v-5" /></svg></div>
            <span className="soon">শীঘ্রই আসছে</span>
            <p style={{ margin: "14px 0 0", color: "#4B3A45", lineHeight: 1.5 }}>কোর্স চালু হলে এখানে জানানো হবে।</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 18 }}>
              <Link href="/exam-preparation" className="btnp">পরীক্ষার প্রস্তুতি নিন</Link>
              <Link href="/news" className="btno">নিউজ দেখুন</Link>
            </div>
          </div>
        ) : cats.map((c) => (
          <div key={c} style={{ marginBottom: 18 }}>
            <h2 style={{ margin: "0 0 10px", fontSize: 22, color: "#8A0053" }}>{c}</h2>
            <div className="ncards">
              {rows.filter((r) => (r.category || "কোর্স") === c).map((r) => (
                <article key={r.id} className="nc">
                  <Link href={`/courses/${r.id}`} className="ncl">
                    <NewsImage src={r.image_url} alt={r.title} loading="lazy" fallbackClassName="ncph" />
                    <span className="ncb">
                      {r.is_featured && <span className="tg" style={{ width: "fit-content" }}>★ Featured</span>}
                      <span className="nct font-bold">{r.title}</span>
                      {r.summary && <span className="ncs">{r.summary}</span>}
                    </span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
    </SiteShell>
  );
}
