import type { Metadata } from "next";
import DetailView from "../../components/DetailView";
import { itemMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return itemMeta("articles", id, `/articles/${id}`, { title: "আর্টিকেল | BDNursingJobs" });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailView table="articles" id={id} crumb="আর্টিকেল" back="/articles" />;
}
