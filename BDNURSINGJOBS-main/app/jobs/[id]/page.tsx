import type { Metadata } from "next";
import JobDetailView from "../JobDetailView";
import { itemMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return itemMeta("jobs", id, `/jobs/${id}`, { title: "নার্সিং চাকরির নিয়োগ বিজ্ঞপ্তি | Bdnursingjobs" });
}

export default async function JobDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <JobDetailView id={id} />;
}
