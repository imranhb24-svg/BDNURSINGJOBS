import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "../lib/seo";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";

const base: Metadata = { title: "অনলাইন কোর্স | Bdnursingjobs", description: "নার্সদের দক্ষতা বাড়ানোর অনলাইন কোর্স।" };
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/courses", base); }

export default function Page() {
  return (
    <SiteShell>
      <PageHead title="অনলাইন কোর্স" crumb="অনলাইন কোর্স" intro="নার্সদের দক্ষতা বাড়ানোর কোর্স শীঘ্রই আসছে।" kind="course" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="panel xsoonbox">
          <div className="big" aria-hidden="true"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#B0006D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 3 9 3 12 0v-5" /></svg></div>
          <span className="soon">শীঘ্রই আসছে</span>
          <p style={{ margin: "14px 0 0", color: "#4B3A45", lineHeight: 1.8 }}>কোর্স চালু হলে এখানে জানানো হবে। আপডেট পেতে সাইটের নিউজ পাতা দেখুন।</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 18 }}>
            <Link href="/exam-preparation" className="btnp">পরীক্ষার প্রস্তুতি নিন</Link>
            <Link href="/news" className="btno">নিউজ দেখুন</Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
