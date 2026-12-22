import type { Metadata } from "next";
import DetailView from "../../components/DetailView";
import { itemMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return itemMeta("news", id, `/news/${id}`, { title: "নিউজ | Bdnursingjobs" });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailView table="news" id={id} crumb="নিউজ" back="/news" />;
}
