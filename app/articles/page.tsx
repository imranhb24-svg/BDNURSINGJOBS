import type { Metadata } from "next";
import ListPage from "../components/ListPage";
import DetailView from "../components/DetailView";
import { sbGet, fmtDate, type Row } from "../lib/supabase";
import { itemMeta } from "../lib/seo";

export const dynamic = "force-dynamic";
const base: Metadata = { title: "আর্টিকেল | Bdnursingjobs", description: "নার্সিং শিক্ষা ও পেশাগত বিষয়ে প্রয়োজনীয় লেখা।" };

export async function generateMetadata({ searchParams }: { searchParams?: Promise<{ id?: string }> }): Promise<Metadata> {
  const sp = searchParams ? await searchParams : undefined;
  return itemMeta("articles", sp?.id, "/articles", base);
}

export default async function Page({ searchParams }: { searchParams?: Promise<{ id?: string }> }) {
  const sp = searchParams ? await searchParams : undefined;
  if (sp?.id) return <DetailView table="articles" id={sp.id} crumb="আর্টিকেল" back="/articles" />;
  const rows = await sbGet<Row>("articles", "order=created_at.desc");
  const items = rows.map((r) => ({ title: r.title, date: fmtDate(r.published_on ?? r.created_at), tag: "আর্টিকেল", href: `/articles/${r.id}`, share: `/articles/${r.id}` }));
  return <ListPage active="/articles" title="আর্টিকেল" crumb="আর্টিকেল" intro="নার্সিং শিক্ষা ও পেশাগত বিষয়ে প্রয়োজনীয় লেখা।" items={items} kind="article" />;
}
