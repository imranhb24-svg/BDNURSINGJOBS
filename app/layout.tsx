import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";

// বাংলার জন্য Hind Siliguri, ইংরেজির জন্য Inter
const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind-siliguri",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "BD Nursing Jobs — আপনার ক্যারিয়ারের নির্ভরযোগ্য সহযোগী",
  description:
    "বাংলাদেশের নার্সিং শিক্ষার্থী ও পেশাজীবীদের জন্য চাকরি, ক্যারিয়ার গাইডলাইন, ফলাফল ও নার্সিং সংবাদ।",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body
        className={`${inter.variable} ${hindSiliguri.variable}`}
        style={{ fontFamily: "var(--font-inter), var(--font-hind-siliguri), sans-serif", lineHeight: 1.65 }}
      >
        {children}
      </body>
    </html>
  );
}
