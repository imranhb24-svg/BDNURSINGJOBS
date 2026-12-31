import type { Metadata } from "next";
import "./globals.css";
import { sbGet } from "./lib/supabase";
import { getSeoDefaults, pageMeta, siteJsonLd } from "./lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const d = await getSeoDefaults();
  const title = `${d.site_name} — ${d.tagline}`;
  const m = await pageMeta("/", { title, description: d.description });
  return { ...m, title, icons: undefined };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const ld = await siteJsonLd();
  // AdSense চালু থাকলে রিভিউ ও অটো-অ্যাডের কোড সব পাতার <head>-এ যোগ হয়
  const ad = (await sbGet<{ adsense_enabled: boolean; adsense_client: string }>("ad_settings", "id=eq.1&select=adsense_enabled,adsense_client"))?.[0];
  const client = ad?.adsense_enabled && /^ca-pub-\d{10,20}$/.test(ad.adsense_client || "") ? ad.adsense_client : "";
  return (
    <html lang="bn">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        {/* ইনস্টল সংকেত React চালুর আগেই ধরে রাখা হয় */}
        <script dangerouslySetInnerHTML={{ __html: `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__bnjInstall=e;dispatchEvent(new Event("bnj-install"))})` }} />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&display=swap" />
        {/* CSS ফাইল আসার আগেই ফন্ট চিনিয়ে দেওয়া হয় */}
        <style dangerouslySetInnerHTML={{ __html: `@font-face{font-family:"SolaimanLipi";unicode-range:U+0000-05FF,U+2000-2BFF;src:url("/fonts/SolaimanLipi-Regular.woff2") format("woff2");font-weight:100 599;font-display:block}@font-face{font-family:"SolaimanLipi";unicode-range:U+0000-05FF,U+2000-2BFF;src:url("/fonts/SolaimanLipi-Bold.woff2") format("woff2");font-weight:600 900;font-display:block}` }} />
        <link rel="preload" href="/fonts/SolaimanLipi-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/SolaimanLipi-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {client && <meta name="google-adsense-account" content={client} />}
        {client && <script async crossOrigin="anonymous" data-adsbygoogle-loader="1" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`} />}
      </head>
      <body style={{ fontFamily: "'BNJ Digits','SolaimanLipi','Hind Siliguri',sans-serif", lineHeight: 1.45 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        {children}
      </body>
    </html>
  );
}
