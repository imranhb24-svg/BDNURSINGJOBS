import { getSettings } from "../lib/settings";
import type { Metadata } from "next";
import Link from "next/link";
import MediaCard from "../components/MediaCard";
import { pageMeta } from "../lib/seo";
import FilterList from "../components/FilterList";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";

const base: Metadata = {
  title: "ক্যারিয়ার | BDNursingJobs",
  description: "নার্সদের জন্য CV তৈরি, কভার লেটার, চাকরিতে আবেদন সহায়তা ও ক্যারিয়ার গাইডলাইন এক জায়গায়।",
};
export async function generateMetadata(): Promise<Metadata> { return pageMeta("/career-services", base); }

const ICON: Record<string, string> = { "/cv-service": "M5 2h10l4 4v16H5zM8 10h8v2H8zM8 14h8v2H8z", "/articles": "M11 2h2v3h6l3 3-3 3h-6v2h6v5h-6v4h-2v-9H5L2 10l3-3h6z", "/jobs": "M9 3h6v4h6v13H3V7h6zm2 2v2h2V5z" };
const S = { fill: "none", stroke: "#B0006D", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export default async function Page() {
  const st = await getSettings();
  const c = st.career;
  const items = [
    { href: "/cv-service", t: c.cv_t, d: c.cv_d, btn: c.cv_b },
    { href: "/articles", t: c.guide_t, d: c.guide_d, btn: c.guide_b },
    { href: "/jobs", t: c.job_t, d: c.job_d, btn: c.job_b },
  ];
  return (
    <SiteShell>
      <PageHead title={st.pages.career_t} crumb="ক্যারিয়ার" intro={st.pages.career_i} kind="career" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <FilterList
          all="সব সেবা"
          className="mc-list"
          chips={[
            { label: "CV সার্ভিস", kws: ["/cv-service"] },
            { label: "গাইডলাইন", kws: ["/articles"] },
            { label: "চাকরি", kws: ["/jobs"] },
          ]}
          items={items.map((x) => ({ key: x.href, text: x.href, node: <MediaCard href={x.href} title={x.t} desc={x.d} btn={x.btn} icon={ICON[x.href]} /> }))}
        />
        <div className="xcta">
          <b>{c.cta}</b>
          <Link href="/cv-service">{c.cta_b} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
        </div>
      </section>
    </SiteShell>
  );
}
