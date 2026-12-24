import ResultSearch from "./ResultSearch";
import Link from "next/link";
import SiteShell, { AdSlot } from "./SiteShell";
import PageHead from "./PageHead";
import ShareBar from "./ShareBar";
import NewsImage from "./NewsImage";
import { sbGet, fmtDate, type Row } from "../lib/supabase";
import { absUrl, getSeoDefaults, DEFAULT_SHARE_IMAGE } from "../lib/seo";
import { site } from "../site";

type NewsRow = Row & { author?: string | null; share_image_url?: string | null; seo_title?: string | null; seo_description?: string | null };

const clip = (t: string, n: number) => {
  const x = String(t || "").replace(/\s+/g, " ").trim();
  return x.length > n ? x.slice(0, n - 1) + "…" : x;
};
// JSON-LD কে <script> এর ভেতরে নিরাপদ রাখতে
const safeJson = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

// নিউজের একক পেজ (সব তথ্য Supabase `news` টেবিল থেকে)
async function NewsArticle({ row }: { row: NewsRow }) {
  const d = await getSeoDefaults();
  const when = row.published_on ?? row.created_at;
  const author = (row.author || "").trim() || "প্রতিবেদক";
  const text = (row.body || "").trim() || (row.summary || "").trim() || (row.description || "").trim();
  const paras = text.split(/\r?\n+/).map((p) => p.trim()).filter(Boolean);
  const ext = row.source_url ?? row.link;
  const path = `/news/${row.id}`;
  const origin = String(site.website || "").replace(/\/+$/, "");
  const url = `${origin}${path}`;
  const img = absUrl(row.share_image_url || row.image_url) || absUrl(d.image) || absUrl(DEFAULT_SHARE_IMAGE);
  const desc = clip(row.seo_description || row.summary || row.description || row.body || d.description, 200);

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        url,
        headline: clip(row.seo_title || row.title, 110),
        description: desc,
        inLanguage: "bn-BD",
        ...(img ? { image: [img] } : {}),
        ...(when ? { datePublished: new Date(when).toISOString() } : {}),
        dateModified: new Date(row.updated_at || when || Date.now()).toISOString(),
        author: (row.author || "").trim() ? { "@type": "Person", name: author } : { "@type": "Organization", name: d.site_name, url: origin },
        publisher: { "@type": "Organization", name: d.site_name, url: origin, logo: { "@type": "ImageObject", url: absUrl(d.logo) || absUrl("/icon.png") } },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "হোম", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "নিউজ", item: `${origin}/news` },
          { "@type": "ListItem", position: 3, name: row.title, item: url },
        ],
      },
    ],
  };

  return (
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(ld) }} />
      <article className="wrap art">
        <nav className="artcrumb" aria-label="breadcrumb">
          <Link href="/">হোম</Link><span aria-hidden="true">›</span><Link href="/news" className="cur">নিউজ</Link>
        </nav>

        <h1 className="arth">{row.title}</h1>
        <p className="artmeta">
          <time dateTime={when ? new Date(when).toISOString() : undefined}>{fmtDate(when)}</time>
          <i aria-hidden="true" />
          <span>{author}</span>
        </p>
        <ShareBar path={path} title={row.title} />

        <figure className="artfig">
          <NewsImage src={row.image_url} alt={row.title} loading="eager" className="artimg" fallbackClassName="artimg" markWidth={90} />
          <figcaption>{row.title}</figcaption>
        </figure>

        <p className="artdate">{fmtDate(when)}</p>
        <div className="artbody">
          {paras.map((p, i) => <p key={i}>{p}</p>)}
          {ext && <a className="btno" href={ext} target="_blank" rel="noopener noreferrer">মূল সূত্র দেখুন</a>}
        </div>
        <div style={{ margin: "16px 0 4px" }}><AdSlot position="detail_inline" /></div>
      </article>
    </SiteShell>
  );
}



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
  if (table === "news") return <NewsArticle row={row as NewsRow} />;
  const text = row.body ?? row.description;
  const ext = row.source_url ?? row.link;
  return (
    <SiteShell>
      <PageHead title={row.title} crumb={crumb} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="panel prose" style={{ padding: 28 }}>
          <NewsImage src={row.image_url} alt={row.title} style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 14, marginBottom: 12, display: "block" }} markWidth={90} />
          <div className="shrow">
            <p style={{ color: "#6B5863", fontSize: 15, margin: 0 }}>{fmtDate(row.published_on ?? row.created_at)}{table === "articles" && ` | ${String((row as any).author || "").trim() || "প্রতিবেদক"}`}</p>
            <ShareBar path={`${back}/${row.id}`} title={row.title} />
          </div>
          {row.summary && <p style={{ fontWeight: 600 }}>{row.summary}</p>}
          {text && <p style={{ whiteSpace: "pre-wrap" }}>{text}</p>}
          {ext && <a className="btno" href={ext} target="_blank" rel="noopener noreferrer">মূল সূত্র দেখুন</a>}
          {table === "results" && /^https:\/\/.+\.pdf(\?.*)?$/i.test(ext || "") && <ResultSearch results={[{ id: row.id, title: row.title, url: ext! }]} />}
        </div>
        <div style={{ margin: "20px 0" }}><AdSlot position="detail_inline" /></div>
      </section>
    </SiteShell>
  );
}
