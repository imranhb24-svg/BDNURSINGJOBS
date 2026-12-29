import type { Metadata } from "next";
import McqAdmin from "./McqAdmin";

export const metadata: Metadata = { title: "MCQ অ্যাডমিন", robots: { index: false, follow: false } };

export default function Page() {
  return <McqAdmin />;
}
