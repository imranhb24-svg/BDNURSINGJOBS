import ShareBar from "../components/ShareBar";
import { getSettings } from "../lib/settings";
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
export default async function Page() {
  const st = await getSettings();
  const c = st.career;
  const items = [
    { href: "/cv-service", ic: icons.cv, t: c.cv_t, d: c.cv_d, btn: c.cv_b },
    { href: "/articles", ic: icons.guide, t: c.guide_t, d: c.guide_d, btn: c.guide_b },
    { href: "/jobs", ic: icons.job, t: c.job_t, d: c.job_d, btn: c.job_b },
  ];
  return (
    <SiteShell>
      <PageHead title={st.pages.career_t} crumb="ক্যারিয়ার" intro={st.pages.career_i} kind="career" />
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
            <div key={x.href} className="crx-card">
              <span className="crx-tile" aria-hidden="true">{x.ic}</span>
              <span className="crx-main">
                <b>{x.t}</b>
                <span className="crx-d">{x.d}</span>
                <span className="crx-act">
                  <Link href={x.href} className="crx-btn">{x.btn} ▶</Link>
                  <ShareBar path={x.href} title={x.t} variant="compact" />
                </span>
              </span>
            </div>
          ) }))}
        />
        <div className="xcta">
          <b>{c.cta}</b>
          <Link href="/cv-service">{c.cta_b} <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
        </div>
      </section>
    </SiteShell>
  );
}
