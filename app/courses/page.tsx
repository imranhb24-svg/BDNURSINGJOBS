import PageTabs from "../components/PageTabs";
import type { Metadata } from "next";
import { pageMeta } from "../lib/seo";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import CoursesView from "./CoursesView";
import { sbGet, type Row } from "../lib/supabase";

export const dynamic = "force-dynamic";
const base: Metadata = { title: "অনলাইন কোর্স | Bdnursingjobs", description: "নার্সদের দক্ষতা বাড়ানোর কোর্স, স্টাডি নোট ও লার্নিং ম্যাটেরিয়াল।" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/courses", base); }

type C = Row & { category?: string | null; is_featured?: boolean };

export default async function Page() {
  const rows = await sbGet<C>("courses", "is_published=eq.true&order=is_featured.desc,created_at.desc");
  return (
    <SiteShell>
      <PageHead title="অনলাইন কোর্স" crumb="কোর্স" intro="কোর্স, স্টাডি নোট ও লার্নিং ম্যাটেরিয়াল এক জায়গায়।" kind="course" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <PageTabs active="/courses" />
        <CoursesView rows={rows} />
      </section>
    </SiteShell>
  );
}
