import type { Metadata } from "next";
import { Noto_Sans_Bengali, Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";
import { getSeoDefaults, pageMeta, siteJsonLd } from "./lib/seo";

// বাংলা ও লাতিন — দুটোর জন্যই Noto Sans Bengali (১ ২ ৩ ... স্পষ্ট ও ধারালো দেখানোর জন্য)।
// Inter শুধু ফলব্যাক হিসেবে থাকে।
const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-noto-bengali",
});
const hind = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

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
      <body
        className={`${notoBengali.variable} ${hind.variable} ${inter.variable}`}
        style={{
          fontFamily: "var(--font-hind), 'Hind Siliguri', var(--font-noto-bengali), 'Noto Sans Bengali', var(--font-inter), sans-serif",
          lineHeight: 1.5,
        }}
      >
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        {children}
      </body>
    </html>
  );
}
