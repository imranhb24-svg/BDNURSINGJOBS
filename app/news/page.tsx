import type { Metadata } from "next";
import CardList from "../components/CardList";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import DetailView from "../components/DetailView";
import { sbGet, type Row } from "../lib/supabase";
import { itemMeta } from "../lib/seo";

export const dynamic = "force-dynamic";
const base: Metadata = { title: "নিউজ | Bdnursingjobs", description: "নার্সিং ও স্বাস্থ্য বিষয়ক সর্বশেষ সংবাদ।" };

export async function generateMetadata({ searchParams }: { searchParams?: Promise<{ id?: string }> }): Promise<Metadata> {
  const sp = searchParams ? await searchParams : undefined;
  return itemMeta("news", sp?.id, "/news", base);
}

export default async function Page({ searchParams }: { searchParams?: Promise<{ id?: string }> }) {
  const sp = searchParams ? await searchParams : undefined;
  if (sp?.id) return <DetailView table="news" id={sp.id} crumb="নিউজ" back="/news" />;
  const rows = await sbGet<Row>("news", "order=created_at.desc");
  return (
    <SiteShell>
      <PageHead title="নিউজ" crumb="নিউজ" intro="নার্সিং ও স্বাস্থ্য বিষয়ক সর্বশেষ সংবাদ।" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        {rows.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখনো কিছু যোগ করা হয়নি।</div>}
        <CardList
          rows={rows}
          path="news"
          all="সব নিউজ"
          chips={[
            { label: "নিয়োগ", kws: ["নিয়োগ", "চাকরি"] },
            { label: "শিক্ষা ও ভর্তি", kws: ["শিক্ষা", "ভর্তি", "পরীক্ষা"] },
            { label: "স্বাস্থ্য", kws: ["স্বাস্থ্য", "হাসপাতাল"] },
          ]}
        />
      </section>
    </SiteShell>
  );
}
