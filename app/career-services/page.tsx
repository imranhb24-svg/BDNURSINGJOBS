import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "../lib/seo";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";

const base: Metadata = {
  title: "ক্যারিয়ার | Bdnursingjobs",
  description: "নার্সদের জন্য CV তৈরি, কভার লেটার, চাকরিতে আবেদন সহায়তা ও ক্যারিয়ার গাইডলাইন এক জায়গায়।",
};
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/career-services", base); }

const items = [
  { href: "/cv-service", t: "CV তৈরি ও সার্ভিস", d: "প্রফেশনাল CV, CV রিভিউ, কভার লেটার ও চাকরিতে আবেদন সেবা।" },
  { href: "/articles", t: "ক্যারিয়ার গাইডলাইন", d: "নার্সিং পেশা ও শিক্ষা বিষয়ে প্রয়োজনীয় লেখা।" },
  { href: "/jobs", t: "চাকরির বিজ্ঞপ্তি", d: "সরকারি ও বেসরকারি নার্সিং চাকরির সর্বশেষ বিজ্ঞপ্তি।" },
];

export default function Page() {
  return (
    <SiteShell>
      <PageHead title="ক্যারিয়ার" crumb="ক্যারিয়ার" intro="CV তৈরি, আবেদন সহায়তা ও ক্যারিয়ার গাইডলাইন — সবকিছু এক জায়গায়।" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="xcr">
          {items.map((x) => (
            <Link key={x.href} href={x.href}><b>{x.t}</b><span>{x.d}</span></Link>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
