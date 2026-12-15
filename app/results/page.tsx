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
  const items = rows.map((r) => ({ title: r.title, date: fmtDate(r.published_on ?? r.created_at), tag: "ফলাফল", href: `/results/${r.id}`, share: `/results/${r.id}` }));
  return <ListPage title="রেজাল্ট" crumb="রেজাল্ট" intro="নিয়োগ ও পরীক্ষার সর্বশেষ ফলাফল এক জায়গায়।" items={items} kind="result" />;
}
