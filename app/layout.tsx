import type { Metadata } from "next";
import "./globals.css";
import { getSeoDefaults, pageMeta, siteJsonLd } from "./lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const d = await getSeoDefaults();
  const title = `${d.site_name} — ${d.tagline}`;
  const m = await pageMeta("/", { title, description: d.description });
  return { ...m, title, alternates: undefined, icons: undefined };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const ld = await siteJsonLd();
  return (
    <html lang="bn">
      <head>
        <link rel="preload" href="/fonts/SolaimanLipi-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/SolaimanLipi-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body style={{ fontFamily: "'SolaimanLipi', sans-serif", lineHeight: 1.6 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        {children}
      </body>
    </html>
  );
}
