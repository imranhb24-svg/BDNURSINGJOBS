import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "../../components/SiteShell";
import PageHead from "../../components/PageHead";
import { sbGet } from "../../lib/supabase";
import CourseView, { type Course } from "./CourseView";
import { itemMeta } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return itemMeta("courses", id, `/courses/${id}`, { title: "অনলাইন কোর্স | Bdnursingjobs" });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = /^\d+$/.test(id) ? (await sbGet<Course>("courses", `id=eq.${id}&limit=1`))[0] : undefined;
  if (!row) notFound();
  return (
    <SiteShell>
      <PageHead title={row.title} crumb="অনলাইন কোর্স" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <CourseView course={row} />
      </section>
    </SiteShell>
  );
}
