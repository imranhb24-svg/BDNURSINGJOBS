import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "../components/SiteShell";
import PageHead from "../components/PageHead";
import { searchAll } from "../lib/search";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "সার্চ | Bdnursingjobs", robots: { index: false } };

const HREF: Record<string, string> = { jobs: "/jobs", news: "/news", articles: "/articles", mcq: "/exam-preparation", results: "/results", courses: "/courses" };

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string }> }) {
  const sp = searchParams ? await searchParams : undefined;
  const q = (sp?.q ?? "").trim();
  const data = await searchAll(q, 20);
  return (
    <SiteShell>
      <PageHead title={q ? `“${q}” এর ফলাফল` : "সার্চ"} crumb="সার্চ" intro={q ? `মোট ${data.total.toLocaleString("bn-BD")}টি ফলাফল পাওয়া গেছে` : undefined} />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="panel">
          <form action="/search" method="get" className="gs-page-in">
            <input name="q" defaultValue={q} className="fi" placeholder="চাকরি, নিউজ, আর্টিকেল, MCQ, রেজাল্ট, কোর্স..." aria-label="সার্চ" />
            <button className="btnp" type="submit">খুঁজুন</button>
          </form>
          {q && data.total === 0 && <p style={{ margin: "16px 0 0", color: "#6B5863" }}>কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</p>}
          {data.groups.map((g) => (
            <div key={g.key} className="gs-pg">
              <div className="gs-pgh"><h2>{g.label} <span>({g.total.toLocaleString("bn-BD")})</span></h2><Link href={HREF[g.key] ?? "/"}>সব দেখুন →</Link></div>
              {g.items.map((it, i) => (
                <Link key={i} href={it.href} className="gs-pi">
                  <span className="font-bold">{it.title}</span>
                  {(it.sub || it.date) && <small>{[it.sub, it.date].filter(Boolean).join(" · ")}</small>}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
