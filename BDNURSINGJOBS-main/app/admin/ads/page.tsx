import type { Metadata } from "next";
import AdsAdmin from "./AdsAdmin";

export const metadata: Metadata = { title: "বিজ্ঞাপন ম্যানেজমেন্ট | Admin", robots: { index: false, follow: false } };

export default function Page() {
  return <AdsAdmin />;
}
