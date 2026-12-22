import PageTabs from "../components/PageTabs";
import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import DetailView from "../components/DetailView";
import ShareBar from "../components/ShareBar";
import NewsImage from "../components/NewsImage";
import { sbGet, fmtDate, type Row } from "../lib/supabase";
import { itemMeta } from "../lib/seo";

export const dynamic = "force-dynamic";
const base: Metadata = { title: "নিউজ | Bdnursingjobs", description: "নার্সিং ও স্বাস্থ্য বিষয়ক সর্বশেষ সংবাদ।" };

export async function generateMetadata({ searchParams }: { searchParams?: Promise<{ id?: string }> }): Promise<Metadata> {
  const sp = searchParams ? await searchParams : undefined;
  return itemMeta("news", sp?.id, "/news", base);
}

export default async function Page({ searchParams }: { searchParams?: Promise<{ id?: string }> }) {
  const sp = searchParams ? await searchParams : undefined;
  if (sp?.id) return <DetailView table="news" id={sp.id} crumb="নিউজ" back="/news" />;
  const rows = await sbGet<Row>("news", "order=created_at.desc");
  return (
    <SiteShell>
      <PageHead title="নিউজ" crumb="নিউজ" intro="নার্সিং ও স্বাস্থ্য বিষয়ক সর্বশেষ সংবাদ।" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <PageTabs active="/news" />
        {rows.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখনো কিছু যোগ করা হয়নি।</div>}
        <div className="ncards">
          {rows.map((r) => (
            <article key={r.id} className="nc">
              <Link href={`/news/${r.id}`} className="ncl">
                <NewsImage src={r.image_url} alt={r.title} loading="lazy" fallbackClassName="ncph" />
                <span className="ncb">
                  <span className="nct font-bold">{r.title}</span>
                  {r.summary && <span className="ncs">{r.summary}</span>}
                </span>
              </Link>
              <div className="ncf">
                <span className="nd"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>{fmtDate(r.published_on ?? r.created_at)}</span>
                <ShareBar path={`/news/${r.id}`} title={r.title} variant="compact" />
                <Link href={`/news/${r.id}`} className="nb">বিস্তারিত পড়ুন →</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
