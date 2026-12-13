import type { Metadata } from "next";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import "./globals.css";
import { getSeoDefaults, pageMeta } from "./lib/seo";

// বাংলা ও লাতিন — দুটোর জন্যই Noto Sans Bengali (১ ২ ৩ ... স্পষ্ট ও ধারালো দেখানোর জন্য)।
// Inter শুধু ফলব্যাক হিসেবে থাকে।
const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-noto-bengali",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

export async function generateMetadata(): Promise<Metadata> {
  const base: Metadata = {
    title: "BD Nursing Jobs — আপনার ক্যারিয়ারের নির্ভরযোগ্য সহযোগী",
    description: "বাংলাদেশের নার্সিং শিক্ষার্থী ও পেশাজীবীদের জন্য চাকরি, ক্যারিয়ার গাইডলাইন, ফলাফল ও নার্সিং সংবাদ।",
  };
  const d = await getSeoDefaults();
  const m = await pageMeta("/", { ...base, description: d.description });
  return { ...m, title: base.title, alternates: undefined };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body
        className={`${notoBengali.variable} ${inter.variable}`}
        style={{
          fontFamily: "var(--font-noto-bengali), 'Noto Sans Bengali', var(--font-inter), sans-serif",
          lineHeight: 1.65,
        }}
      >
        {children}
      </body>
    </html>
  );
}
