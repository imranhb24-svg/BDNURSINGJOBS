import type { Metadata } from "next";
import "./globals.css";
import { site } from "./site";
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
  return (
    <html lang="bn">
      <head>
        {site.adsenseClient && (
          <script async crossOrigin="anonymous" src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}`} data-adsbygoogle-loader="1" />
        )}
        {/* গুগল সার্চের ফেভিকনের জন্য: HTML-এর <head>-এই সরাসরি লেখা (48px-এর গুণিতক, বর্গাকার) */}
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" href="/icon.png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180" />
        <link rel="preload" href="/fonts/SolaimanLipi-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/SolaimanLipi-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body style={{ fontFamily: "'SolaimanLipi', sans-serif", lineHeight: 1.45 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        {children}
      </body>
    </html>
  );
}
