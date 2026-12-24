import type { Metadata } from "next";
import { sbGet, sbUrl, sbKey } from "./supabase";
import { site } from "../site";

// ডিফল্ট SEO (অ্যাডমিন > সাইট সেটিং > "SEO ও শেয়ার প্রিভিউ" থেকে বদলানো যায়)
export type SeoDefaults = { site_name: string; title_suffix: string; tagline: string; description: string; image: string; logo: string };
export const DEFAULT_SHARE_IMAGE = "/og-default.png";
const FALLBACK: SeoDefaults = {
  site_name: "BD Nursing Jobs",
  title_suffix: "BD Nursing Jobs",
  tagline: "Built for Your Career.",
  description: "বাংলাদেশের নার্সিং চাকরি, নিয়োগ বিজ্ঞপ্তি ও নার্সিং ক্যারিয়ার বিষয়ক প্ল্যাটফর্ম।",
  image: "",
  logo: "",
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
    return { site_name: pick("site_name"), title_suffix: pick("title_suffix"), tagline: pick("tagline"), description: pick("description"), image: typeof v.image === "string" ? v.image.trim() : "", logo: typeof v.logo === "string" ? v.logo.trim() : "" };
  } catch {
    return FALLBACK;
  }
}

const TYPE_BY_TABLE: Record<string, string> = { jobs: "article", news: "article", articles: "article", results: "article", courses: "article", cv_services: "website", notices: "article" };

function build(opts: { title: string; desc: string; url: string; image?: string; d: SeoDefaults; type?: string; time?: string; modified?: string; fullTitle?: string; isDefaultImage?: boolean }): Metadata {
  const { title, desc, url, image, d, type = "website", time } = opts;
  const imgs = image ? [{ url: image, alt: title, ...(opts.isDefaultImage ? { width: 1200, height: 630 } : {}) }] : [];
  return {
    metadataBase: new URL(origin() || "http://localhost:3000"),
    title: opts.fullTitle ?? title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title, description: desc, url, type: type as any, siteName: d.site_name, locale: "bn_BD",
      ...(imgs.length ? { images: imgs } : {}),
      ...(type === "article" && time ? { publishedTime: time } : {}),
      ...(type === "article" && opts.modified ? { modifiedTime: opts.modified } : {}),
    },
    ...(opts.modified ? { other: { "og:updated_time": opts.modified } } : {}),
    twitter: { card: image ? "summary_large_image" : "summary", title, description: desc, ...(image ? { images: [image] } : {}) },
  };
}

// বিভাগভিত্তিক শেয়ার প্রিভিউ ছবি
const SECTION_IMAGE: Record<string, string> = {
  "/jobs": "/og/jobs-v1.jpg", "/news": "/og/news-v1.jpg", "/articles": "/og/articles-v1.jpg", "/results": "/og/results-v1.jpg",
  "/courses": "/og/courses-v1.jpg", "/exam-preparation": "/og/exam-v1.jpg", "/career-services": "/og/career-v1.jpg", "/cv-service": "/og/cv-v1.jpg",
};
const sectionImage = (path: string) => SECTION_IMAGE["/" + (path.split(/[/?]/)[1] || "")];

// লিস্ট/স্ট্যাটিক পেজ: ডিফল্ট শেয়ার ছবিসহ প্রিভিউ
export async function pageMeta(path: string, fallback: Metadata, opts?: { image?: string; imageSized?: boolean }): Promise<Metadata> {
  const d = await getSeoDefaults();
  const t = typeof fallback.title === "string" ? fallback.title : d.site_name;
  const desc = clip(String(fallback.description || d.description));
  return { ...fallback, ...build({ title: t, desc, url: `${origin()}${path}`, image: absUrl(opts?.image || sectionImage(path)) || absUrl(d.image) || absUrl(DEFAULT_SHARE_IMAGE), isDefaultImage: opts?.image ? !!opts.imageSized : !!sectionImage(path) || !d.image, d, fullTitle: t }) };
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
  const own = absUrl(row.share_image_url || row.image_url);
  const image = own || absUrl(sectionImage(path)) || absUrl(d.image) || absUrl(DEFAULT_SHARE_IMAGE);
  const canonicalPath = /^\/(jobs|news|articles|results)\/\d+$/.test(path) ? path : `${path.replace(/\/$/, "")}/${row.id}`;
  const customCanonical = absUrl(row.canonical_url);
  const url = customCanonical && customCanonical.startsWith(`${origin()}/`) ? customCanonical : `${origin()}${canonicalPath}`;
  return build({ title, desc, url, image, d, type: TYPE_BY_TABLE[table] || "article", time: row.published_on || row.created_at, modified: row.updated_at || undefined, isDefaultImage: !own && (!!sectionImage(path) || !d.image), fullTitle: `${title} | ${d.title_suffix}` });
}

// সাইট/সংস্থার JSON-LD (সার্চ ইঞ্জিনের জন্য লোগোসহ)
export async function siteJsonLd() {
  const d = await getSeoDefaults();
  const logo = absUrl(d.logo) || absUrl("/icon.png");
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: d.site_name, url: origin(), logo, slogan: d.tagline },
      { "@type": "WebSite", name: d.site_name, url: origin(), inLanguage: "bn-BD", potentialAction: { "@type": "SearchAction", target: `${origin()}/search?q={search_term_string}`, "query-input": "required name=search_term_string" } },
    ],
  });
}


// ---------- পরীক্ষার লিংকের শেয়ার প্রিভিউ ----------
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const toBn = (n: number | string) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
const oneLine = (t: unknown) => String(t ?? "").replace(/\s+/g, " ").trim();

// Supabase থেকে প্রকাশিত পরীক্ষার প্রকৃত তথ্য (সঠিক উত্তর বা পরীক্ষার্থীর তথ্য ছাড়া)
async function callRpc(fn: string, args: Record<string, unknown>): Promise<any> {
  if (!sbUrl || !sbKey) return null;
  try {
    const r = await fetch(`${sbUrl}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

export async function getExamShare(id: string): Promise<any | null> {
  const j = await callRpc("get_exam_share_meta", { p_id: Number(id) });
  if (j && typeof j === "object" && j.id) return j;
  // exam_share.sql এখনো না চালানো থাকলে পুরনো পাবলিক ফাংশন থেকে (কোর্সের নাম ছাড়া) তথ্য নেওয়া হয়
  const list = await callRpc("list_published_exams", {});
  const ex = Array.isArray(list) ? list.find((x: any) => String(x.id) === String(id)) : null;
  return ex ? { ...ex, course_name: ex.course_name ?? null } : null;
}

// /exam-preparation?id=N — প্রতিটি পরীক্ষার নিজস্ব Title, Description, Canonical ও Share Image (JavaScript ছাড়াই সার্ভার থেকে)
export async function examMeta(id: string | undefined, path: string, fallback: Metadata): Promise<Metadata> {
  if (!id || !/^\d+$/.test(id)) return pageMeta(path, fallback);
  const ex = await getExamShare(id);
  if (!ex) return pageMeta(path, fallback);
  const d = await getSeoDefaults();
  const name = oneLine(ex.title) || d.site_name;
  const title = clip(oneLine(ex.seo_title) || name, 90);

  const lines: string[] = [];
  const subject = oneLine(ex.subject) || oneLine(ex.topic);
  if (subject) lines.push(`বিষয়: ${subject}`);
  if (oneLine(ex.course_name)) lines.push(`কোর্স: ${oneLine(ex.course_name)}`);
  if (Number(ex.duration_minutes) > 0) lines.push(`সময়: ${toBn(ex.duration_minutes)} মিনিট`);
  if (Number(ex.question_count) > 0) lines.push(`মোট প্রশ্ন: ${toBn(ex.question_count)}টি`);
  const own = oneLine(ex.seo_description);
  const desc = own ? clip(own, 300) : (lines.length ? lines.join("\n") : clip(String(fallback.description || d.description)));

  const custom = absUrl(ex.share_image_url);
  const image = custom || `${origin()}/api/exam-og/${ex.id}`;
  const url = `${origin()}${path}`;
  const m = build({ title, desc, url, image, d, type: "website", time: ex.created_at, isDefaultImage: !custom, fullTitle: `${title} | ${d.title_suffix}` });
  if (!custom && m.openGraph) (m.openGraph as any).images = [{ url: image, alt: title, width: 1200, height: 630, type: "image/png" }];
  return m;
}
