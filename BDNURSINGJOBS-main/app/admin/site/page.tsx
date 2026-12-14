import type { Metadata } from "next";
import SiteAdmin from "./SiteAdmin";

export const metadata: Metadata = { title: "সাইট সেটিং", robots: { index: false, follow: false } };

export default function Page() {
  return <SiteAdmin />;
}
