import { getSettings, tabChips } from "../lib/settings";
import ResultSearch from "../components/ResultSearch";
import type { Metadata } from "next";
import ListPage from "../components/ListPage";
import DetailView from "../components/DetailView";
import { sbGet, fmtDate, type Row } from "../lib/supabase";
import { itemMeta } from "../lib/seo";

export const dynamic = "force-dynamic";
const base: Metadata = { title: "রেজাল্ট | Bdnursingjobs", description: "নিয়োগ ও পরীক্ষার সর্বশেষ ফলাফল এক জায়গায়।" };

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
  return <ListPage top={<ResultSearch results={pdfs} />} title={st.pages.res_t} crumb="ফলাফল" intro={st.pages.res_i} items={items} kind="result"
    chips={tabChips(st.tabs, "res").map((c) => ({ label: c.label, kw: c.kws[0] }))}
    heading="সাম্প্রতিক ফলাফল" emptyTitle="ফলাফল প্রকাশিত হয়নি" emptyText="বর্তমানে কোনো ফলাফল প্রকাশিত হয়নি। পরবর্তীতে আবার চেষ্টা করুন।" />;
}
