import type { Metadata } from "next";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import CardList from "../components/CardList";
import DetailView from "../components/DetailView";
import { sbGet, type Row } from "../lib/supabase";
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
  return (
    <SiteShell>
      <PageHead title="আর্টিকেল" crumb="আর্টিকেল" intro="নার্সিং শিক্ষা ও পেশাগত বিষয়ে প্রয়োজনীয় লেখা।" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        {rows.length === 0 && <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>এখনো কিছু যোগ করা হয়নি।</div>}
        <CardList
          rows={rows}
          path="articles"
          all="সব আর্টিকেল"
          chips={[
            { label: "নার্সিং শিক্ষা", kws: ["শিক্ষা", "ভর্তি", "কোর্স"] },
            { label: "ক্যারিয়ার", kws: ["ক্যারিয়ার", "চাকরি", "নিয়োগ"] },
            { label: "পরীক্ষা প্রস্তুতি", kws: ["পরীক্ষা", "প্রস্তুতি"] },
          ]}
        />
      </section>
    </SiteShell>
  );
}
