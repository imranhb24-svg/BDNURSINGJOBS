import Link from "next/link";
import SiteShell, { AdSlot } from "./SiteShell";
import PageHead from "./PageHead";
import ShareBar from "./ShareBar";
import NewsImage from "./NewsImage";
import { sbGet, fmtDate, type Row } from "../lib/supabase";

export default async function DetailView({ table, id, crumb, back }: { table: string; id: string; crumb: string; back: string }) {
  const row = /^\d+$/.test(id) ? (await sbGet<Row>(table, `id=eq.${id}&limit=1`))[0] : undefined;
  if (!row) {
    return (
      <SiteShell>
        <PageHead title="পাওয়া যায়নি" crumb={crumb} />
        <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
          <div className="panel"><Link href={back} style={{ color: "#B0006D", fontWeight: 600 }}>← ফিরে যান</Link></div>
        </section>
      </SiteShell>
    );
  }
  const text = row.body ?? row.description;
  const ext = row.source_url ?? row.link;
  return (
    <SiteShell>
      <PageHead title={row.title} crumb={crumb} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="panel prose" style={{ padding: 28 }}>
          {row.image_url && <NewsImage src={row.image_url} alt={row.title} style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 14, marginBottom: 12, display: "block" }} markWidth={90} />}
          <div className="shrow">
            <p style={{ color: "#6B5863", fontSize: 15, margin: 0 }}>{fmtDate(row.published_on ?? row.created_at)}</p>
            <ShareBar path={`${back}?id=${row.id}`} title={row.title} />
          </div>
          {row.summary && <p style={{ fontWeight: 600 }}>{row.summary}</p>}
          {text && <p style={{ whiteSpace: "pre-wrap" }}>{text}</p>}
          {ext && <a className="btno" href={ext} target="_blank" rel="noopener noreferrer">মূল সূত্র দেখুন</a>}
        </div>
        <div style={{ margin: "20px 0" }}><AdSlot position="detail_inline" /></div>
      </section>
    </SiteShell>
  );
}
