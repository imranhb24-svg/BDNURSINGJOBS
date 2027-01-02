import { getSettings, tabChips } from "../lib/settings";
import ResultSearch from "../components/ResultSearch";
import type { Metadata } from "next";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import FilterList from "../components/FilterList";
import MediaCard, { EndBanner } from "../components/MediaCard";
import DetailView from "../components/DetailView";
import ResultChecker from "./ResultChecker";
import { sbGet, fmtDate, type Row } from "../lib/supabase";
import { itemMeta } from "../lib/seo";

export const dynamic = "force-dynamic";
const base: Metadata = { title: "রেজাল্ট | BDNursingJobs", description: "নিয়োগ ও পরীক্ষার সর্বশেষ ফলাফল এক জায়গায়।" };

export async function generateMetadata({ searchParams }: { searchParams?: Promise<{ id?: string }> }): Promise<Metadata> {
  const sp = searchParams ? await searchParams : undefined;
  return itemMeta("results", sp?.id, "/results", base);
}

export default async function Page({ searchParams }: { searchParams?: Promise<{ id?: string }> }) {
  const sp = searchParams ? await searchParams : undefined;
  if (sp?.id) return <DetailView table="results" id={sp.id} crumb="রেজাল্ট" back="/results" />;
  const rows = await sbGet<Row>("results", "order=created_at.desc");
  const items = rows.map((r) => ({ title: r.title, date: fmtDate(r.published_on ?? r.created_at), href: `/results/${r.id}`, share: `/results/${r.id}` }));
  const pdfs = rows
    .filter((r) => /^https:\/\/.+\.pdf(\?.*)?$/i.test(r.link || ""))
    .map((r) => ({ id: r.id, title: r.title, url: r.link! }));
  const st = await getSettings();
  return (
    <SiteShell>
      <PageHead title={st.pages.res_t} crumb="ফলাফল" intro={st.pages.res_i} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <ResultChecker />
        <ResultSearch results={pdfs} />
        <FilterList
          all="সব ফলাফল"
          className="mc-list"
          chips={tabChips(st.tabs, "res")}
          items={rows.map((r) => ({ key: String(r.id), text: r.title, node: <MediaCard href={`/results/${r.id}`} img={(r as any).image_url} title={r.title} badges={(r as any).badges || fmtDate(r.published_on ?? r.created_at).replace(",", "")} desc={(r as any).summary} btn="ফলাফল দেখুন" /> }))}
        />
        {rows.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখনো কোনো ফলাফল প্রকাশ করা হয়নি।</div>}
        <EndBanner href="/jobs" btn="চাকরি দেখুন" />
      </section>
    </SiteShell>
  );
}
