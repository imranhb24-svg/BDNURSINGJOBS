import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "../components/SiteShell";
import JobsList from "./JobsList";
import { sbGet } from "../lib/supabase";
import type { Job } from "./data";
import JobDetailView from "./JobDetailView";
import { itemMeta } from "../lib/seo";

export const dynamic = "force-dynamic";

const baseMeta: Metadata = {
  title: "নার্সিং চাকরির নিয়োগ বিজ্ঞপ্তি | Bdnursingjobs",
  description: "বাংলাদেশের সরকারি ও বেসরকারি নার্সিং চাকরির সর্বশেষ নিয়োগ বিজ্ঞপ্তি।",
};

export async function generateMetadata({ searchParams }: { searchParams?: Promise<{ id?: string }> }): Promise<Metadata> {
  const sp = searchParams ? await searchParams : undefined;
  return itemMeta("jobs", sp?.id, "/jobs", baseMeta);
}

export default async function JobsPage({ searchParams }: { searchParams?: Promise<{ q?: string; type?: string; id?: string }> }) {
  const sp = searchParams ? await searchParams : undefined;
  if (sp?.id) return <JobDetailView id={sp.id} />;
  const jobs = await sbGet<Job>("jobs", "order=created_at.desc");
  return (
    <SiteShell>
      <section className="pagehead">
        <div className="wrap">
          <div className="crumb"><Link href="/">হোম</Link> / চাকরি</div>
          <h1 className="font-bold" style={{ margin: 0, fontSize: 38, lineHeight: 1.25 }}>নার্সিং চাকরির নিয়োগ বিজ্ঞপ্তি</h1>
        </div>
      </section>
      <JobsList jobs={jobs} initialQ={sp?.q ?? ""} initialType={sp?.type ?? "সব"} />
    </SiteShell>
  );
}
