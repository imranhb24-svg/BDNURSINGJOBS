import type { Metadata } from "next";
import DetailView from "../../components/DetailView";
import { itemMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return itemMeta("results", id, `/results/${id}`, { title: "রেজাল্ট | Bdnursingjobs" });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailView table="results" id={id} crumb="রেজাল্ট" back="/results" />;
}
