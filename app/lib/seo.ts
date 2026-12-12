import type { Metadata } from "next";
import { sbGet } from "./supabase";
import { site } from "../site";

const clip = (t: string, n = 160) => {
  const x = t.replace(/\s+/g, " ").trim();
  return x.length > n ? x.slice(0, n - 1) + "…" : x;
};

// একক আইটেমের জন্য Open Graph + Twitter Card (ফেসবুক/হোয়াটসঅ্যাপ প্রিভিউ)
export async function itemMeta(table: string, id: string | undefined, path: string, fallback: Metadata): Promise<Metadata> {
  if (!id || !/^\d+$/.test(id)) return fallback;
  const row = (await sbGet<any>(table, `id=eq.${id}&limit=1`))[0];
  if (!row) return fallback;
  const desc = clip(String(row.summary || row.description || row.body || (row.org ? `${row.org}${row.district ? ` — ${row.district}` : ""}` : "") || fallback.description || ""));
  const url = `${site.website}${path}?id=${row.id}`;
  const image: string | undefined = row.image_url || undefined;
  return {
    title: `${row.title} | Bdnursingjobs`,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title: row.title,
      description: desc,
      url,
      type: "article",
      siteName: "Bdnursingjobs",
      locale: "bn_BD",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: row.title,
      description: desc,
      ...(image ? { images: [image] } : {}),
    },
  };
}
