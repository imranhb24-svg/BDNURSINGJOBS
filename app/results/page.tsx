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
  return <ListPage active="/results" top={<ResultSearch results={pdfs} />} title="ফলাফল" crumb="ফলাফল" intro="নিয়োগ ও ভর্তি পরীক্ষার ফলাফল এক জায়গায়।" items={items} kind="result"
    chips={[{ label: "নিয়োগ ফলাফল", kw: "নিয়োগ" }, { label: "ভর্তি পরীক্ষার ফলাফল", kw: "ভর্তি" }]}
    heading="সাম্প্রতিক ফলাফল" emptyTitle="ফলাফল প্রকাশিত হয়নি" emptyText="বর্তমানে কোনো ফলাফল প্রকাশিত হয়নি। পরবর্তীতে আবার চেষ্টা করুন।" />;
}
