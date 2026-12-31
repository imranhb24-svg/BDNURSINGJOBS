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
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" />
        <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@500;600;700&text=${encodeURIComponent("০১২৩৪৫৬৭৮৯")}&display=swap`} />
        {client && <meta name="google-adsense-account" content={client} />}
        {client && <script async crossOrigin="anonymous" data-adsbygoogle-loader="1" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`} />}
      </head>
      <body style={{ fontFamily: "'Baloo Da 2','Hind Siliguri',sans-serif", lineHeight: 1.45 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        {children}
      </body>
    </html>
  );
}
