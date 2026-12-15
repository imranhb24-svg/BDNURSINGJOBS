import type { Metadata } from "next";
import DetailView from "../../components/DetailView";
import { itemMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return itemMeta("courses", id, `/courses/${id}`, { title: "অনলাইন কোর্স | Bdnursingjobs" });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailView table="courses" id={id} crumb="অনলাইন কোর্স" back="/courses" />;
}
