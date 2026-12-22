import type { Metadata } from "next";
import DemosAdmin from "./DemosAdmin";

export const metadata: Metadata = { title: "ডেমো ম্যানেজমেন্ট | Admin", robots: { index: false, follow: false } };

export default function Page() {
  return <DemosAdmin />;
}
