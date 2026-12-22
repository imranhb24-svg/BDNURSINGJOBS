import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "../lib/seo";
import FilterList from "../components/FilterList";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";

const base: Metadata = {
  title: "ক্যারিয়ার | Bdnursingjobs",
  description: "নার্সদের জন্য CV তৈরি, কভার লেটার, চাকরিতে আবেদন সহায়তা ও ক্যারিয়ার গাইডলাইন এক জায়গায়।",
};
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/career-services", base); }

const S = { fill: "none", stroke: "#B0006D", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const icons = {
  cv: <svg width="30" height="30" viewBox="0 0 24 24" {...S}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>,
  guide: <svg width="30" height="30" viewBox="0 0 24 24" {...S}><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 3 9 3 12 0v-5" /></svg>,
  job: <svg width="30" height="30" viewBox="0 0 24 24" {...S}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></svg>,
};
const items = [
  { href: "/cv-service", tag: "সার্ভিস", btn: "সার্ভিস দেখুন", ic: icons.cv, t: "CV তৈরি ও সার্ভিস", d: "প্রফেশনাল CV, কভার লেটার ও চাকরিতে আবেদন সেবা।" },
  { href: "/articles", tag: "গাইডলাইন", btn: "লেখা পড়ুন", ic: icons.guide, t: "ক্যারিয়ার গাইডলাইন", d: "নার্সিং পেশা ও শিক্ষা বিষয়ক প্রয়োজনীয় তথ্য ও লেখা।" },
  { href: "/jobs", tag: "চাকরি", btn: "চাকরি দেখুন", ic: icons.job, t: "চাকরির বিজ্ঞপ্তি", d: "সরকারি ও বেসরকারি নার্সিং চাকরির সর্বশেষ বিজ্ঞপ্তি।" },
];

export default function Page() {
  return (
    <SiteShell>
      <PageHead title="ক্যারিয়ার" crumb="ক্যারিয়ার" intro="CV তৈরি, আবেদন সহায়তা ও ক্যারিয়ার গাইডলাইন।" kind="career" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <FilterList
          all="সব সেবা"
          className="crx"
          chips={[
            { label: "CV সার্ভিস", kws: ["/cv-service"] },
            { label: "গাইডলাইন", kws: ["/articles"] },
            { label: "চাকরি", kws: ["/jobs"] },
          ]}
          items={items.map((x) => ({ key: x.href, text: x.href, node: (
            <Link key={x.href} href={x.href} className="crx-card">
              <span className="crx-tile" aria-hidden="true">{x.ic}</span>
              <span className="crx-main">
                <b>{x.t}</b>
                <span className="crx-d">{x.d}</span>
                <span className="crx-btn">{x.btn} ▶</span>
              </span>
            </Link>
          ) }))}
        />
        <div className="xcta">
          <b>সঠিক ক্যারিয়ার গড়ুন, আমাদের সাথে থাকুন</b>
          <Link href="/cv-service">CV সার্ভিস দেখুন <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
        </div>
      </section>
    </SiteShell>
  );
}
