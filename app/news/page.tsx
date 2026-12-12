import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import DetailView from "../components/DetailView";
import CopyLink from "../components/CopyLink";
import { MARK_WHITE } from "../components/logoData";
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
        {rows.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখনো কিছু যোগ করা হয়নি।</div>}
        <div className="ncards">
          {rows.map((r) => (
            <article key={r.id} className="nc">
              <Link href={`/news?id=${r.id}`} className="ncl">
                {r.image_url
                  ? <img src={r.image_url} alt={r.title} loading="lazy" />
                  : <span className="ncph"><img src={MARK_WHITE} alt="" style={{ width: 54 }} /></span>}
                <span className="ncb">
                  <span className="mu" style={{ fontSize: 13 }}>{fmtDate(r.published_on ?? r.created_at)}</span>
                  <span className="nct">{r.title}</span>
                  {r.summary && <span className="ncs">{r.summary}</span>}
                </span>
              </Link>
              <div className="ncf"><CopyLink path={`/news?id=${r.id}`} /></div>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
