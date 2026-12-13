import type { Metadata } from "next";
import { sbGet } from "./supabase";
import { site } from "../site";

// ডিফল্ট SEO (অ্যাডমিন > সাইট সেটিং > "SEO ও শেয়ার প্রিভিউ" থেকে বদলানো যায়)
export type SeoDefaults = { site_name: string; title_suffix: string; description: string; image: string };
const FALLBACK: SeoDefaults = {
  site_name: "BD Nursing Jobs",
  title_suffix: "BD Nursing Jobs",
  description: "বাংলাদেশের নার্সিং শিক্ষার্থী ও পেশাজীবীদের জন্য চাকরি, ক্যারিয়ার গাইডলাইন, ফলাফল ও নার্সিং সংবাদ।",
  image: "",
};

const clip = (t: string, n = 160) => {
  const x = String(t || "").replace(/\s+/g, " ").trim();
  return x.length > n ? x.slice(0, n - 1) + "…" : x;
};
const origin = () => String(site.website || "").replace(/\/+$/, "");
export const absUrl = (u?: string | null): string | undefined => {
  const v = (u || "").trim();
  if (!v) return undefined;
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("//")) return `https:${v}`;
  return `${origin()}${v.startsWith("/") ? "" : "/"}${v}`;
};

export async function getSeoDefaults(): Promise<SeoDefaults> {
  try {
    const row = (await sbGet<any>("site_settings", "key=eq.seo&limit=1"))[0];
    const v = row?.value || {};
    const pick = (k: keyof SeoDefaults) => (typeof v[k] === "string" && v[k].trim() ? v[k].trim() : FALLBACK[k]);
    return { site_name: pick("site_name"), title_suffix: pick("title_suffix"), description: pick("description"), image: typeof v.image === "string" ? v.image.trim() : "" };
  } catch {
    return FALLBACK;
  }
}

const TYPE_BY_TABLE: Record<string, string> = { jobs: "article", news: "article", articles: "article", results: "article", courses: "article", cv_services: "website", notices: "article" };

function build(opts: { title: string; desc: string; url: string; image?: string; d: SeoDefaults; type?: string; time?: string; fullTitle?: string }): Metadata {
  const { title, desc, url, image, d, type = "website", time } = opts;
  const imgs = image ? [{ url: image, alt: title }] : [];
  return {
    metadataBase: new URL(origin() || "http://localhost:3000"),
    title: opts.fullTitle ?? title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title, description: desc, url, type: type as any, siteName: d.site_name, locale: "bn_BD",
      ...(imgs.length ? { images: imgs } : {}),
      ...(type === "article" && time ? { publishedTime: time } : {}),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description: desc, ...(image ? { images: [image] } : {}) },
  };
}

// লিস্ট/স্ট্যাটিক পেজ: ডিফল্ট শেয়ার ছবিসহ প্রিভিউ
export async function pageMeta(path: string, fallback: Metadata): Promise<Metadata> {
  const d = await getSeoDefaults();
  const t = typeof fallback.title === "string" ? fallback.title : d.site_name;
  const desc = clip(String(fallback.description || d.description));
  return { ...fallback, ...build({ title: t, desc, url: `${origin()}${path}`, image: absUrl(d.image), d, fullTitle: t }) };
}

// একক আইটেম (চাকরি, পরীক্ষা, রেজাল্ট, নিউজ, আর্টিকেল, কোর্স, CV সার্ভিস, নোটিশ): প্রতিটির নিজস্ব Title/Description/Image
export async function itemMeta(table: string, id: string | undefined, path: string, fallback: Metadata): Promise<Metadata> {
  if (!id || !/^\d+$/.test(id)) return pageMeta(path, fallback);
  let row: any;
  try { row = (await sbGet<any>(table, `id=eq.${id}&limit=1`))[0]; } catch { row = undefined; }
  if (!row) return pageMeta(path, fallback);
  const d = await getSeoDefaults();
  const title = clip(String(row.seo_title || row.title || row.name || d.site_name), 90);
  const desc = clip(String(row.seo_description || row.summary || row.description || row.body || (row.org ? `${row.org}${row.district ? ` — ${row.district}` : ""}` : "") || fallback.description || d.description));
  const image = absUrl(row.share_image_url || row.image_url || row.logo_url) || absUrl(d.image);
  const url = `${origin()}${path}?id=${row.id}`;
  return build({ title, desc, url, image, d, type: TYPE_BY_TABLE[table] || "article", time: row.published_on || row.created_at, fullTitle: `${title} | ${d.title_suffix}` });
}
