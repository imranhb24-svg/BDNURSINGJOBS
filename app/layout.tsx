import type { Metadata } from "next";
import { Noto_Sans_Bengali, Inter } from "next/font/google";
import "./globals.css";

// বাংলার জন্য Noto Sans Bengali (যাতে সংখ্যা '১' স্পষ্ট দেখায়), ইংরেজির জন্য Inter
const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-noto-sans-bengali",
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
  icons: {
    icon: [
      { url: "https://www.bdnursingjobs.com/logo.png", sizes: "192x192", type: "image/png" },
      { url: "https://www.bdnursingjobs.com/logo.png", sizes: "48x48", type: "image/png" },
    ],
    shortcut: "https://www.bdnursingjobs.com/logo.png",
    apple: "https://www.bdnursingjobs.com/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body
        className={`${inter.variable} ${notoSansBengali.variable}`}
        style={{
          fontFamily: "var(--font-inter), var(--font-noto-sans-bengali), sans-serif",
          lineHeight: 1.65,
        }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "BDNURSINGJOBS",
              url: "https://www.bdnursingjobs.com",
              logo: "https://www.bdnursingjobs.com/logo.png",
            }),
          }}
        />
        {children}
      </body>
    </html>
  );
}
