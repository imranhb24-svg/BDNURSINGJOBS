import { isClosed } from "./lib/deadline";
import type { Metadata } from "next";
import { pageMeta, getSeoDefaults } from "./lib/seo";
import Link from "next/link";
import SiteShell from "./components/SiteShell";
import AdSlot from "./components/ManagedAdSlot";
import Icon from "./components/icons";
import Ico from "./components/xicons";
import OrgLogo from "./components/OrgLogo";
import NewsImage from "./components/NewsImage";
import { HeroSearch } from "./components/SearchUI";
import { getSettings, safeHref } from "./lib/settings";
import { sbGet, fmtDate, type Row, sbCount, sbUrl, sbKey } from "./lib/supabase";
import type { Job } from "./jobs/data";

export const dynamic = "force-dynamic";

const base: Metadata = {
  title: "Bdnursingjobs | বাংলাদেশের নার্সদের চাকরি ও ক্যারিয়ার প্ল্যাটফর্ম",
  description: "সরকারি ও বেসরকারি নার্সিং চাকরির বিজ্ঞপ্তি, রেজাল্ট, নিউজ, CV তৈরি ও MCQ প্রস্তুতি এক জায়গায়।",
};
export async function generateMetadata(): Promise<Metadata> {
  const [d, st] = await Promise.all([getSeoDefaults(), getSettings()]);
  const h = st.hero;
  // শেয়ার প্রিভিউ: হিরোর লেখা + হিরোর ছবি। অ্যাডমিন থেকে হিরো ছবি দিলে সেটাই, নাহলে তৈরি করা /og-home.jpg
  const own = safeHref(h.image);
  const title = `${h.headline} ${h.highlight}`.replace(/\s+/g, " ").trim() || `${d.site_name} — ${d.tagline}`;
  const description = [h.pill, h.subline].map((x) => (x || "").trim()).filter(Boolean).join("। ") || d.description;
  return pageMeta("/", { title, description }, { image: own || "/og-home-v2.jpg", imageSized: !own });
}

const tiles = [
  { icon: "course", href: "/courses", t: "শিক্ষা", d: "নার্সিং শিক্ষা ও প্রশিক্ষণ" },
  { icon: "job", href: "/jobs", t: "চাকরি", d: "সরকারি ও বেসরকারি নিয়োগ" },
  { icon: "cv", href: "/career-services", t: "ক্যারিয়ার", d: "CV তৈরি ও ক্যারিয়ার গাইড" },
  { icon: "news", href: "/news", t: "সংবাদ", d: "নার্সিং ও স্বাস্থ্য খাতের খবর" },
  { icon: "mcq", href: "/exam-preparation", t: "পরীক্ষার প্রস্তুতি", d: "MCQ, কুইজ ও মডেল টেস্ট" },
  { icon: "res", href: "/results", t: "ফলাফল", d: "ভর্তি ও নিয়োগ পরীক্ষার ফলাফল" },
];

const services = [
  { t: "চাকরির বিজ্ঞপ্তি ও আবেদন সহায়তা", href: "/jobs" },
  { t: "প্রফেশনাল CV ও কভার লেটার", href: "/cv-service" },
  { t: "MCQ প্রস্তুতি", href: "/exam-preparation" },
  { t: "নার্সিং ক্যারিয়ার গাইডলাইন", href: "/articles" },
];

function CvArt() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style={{ flex: "0 0 64px" }}>
      <rect x="10" y="4" width="38" height="50" rx="5" fill="#fff" />
      <rect x="17" y="14" width="24" height="3" rx="1.5" fill="#B9A3B1" />
      <rect x="17" y="22" width="24" height="3" rx="1.5" fill="#B9A3B1" />
      <rect x="17" y="30" width="16" height="3" rx="1.5" fill="#B9A3B1" />
      <rect x="17" y="38" width="20" height="3" rx="1.5" fill="#B9A3B1" />
      <circle cx="46" cy="46" r="13" fill="#2F9BFF" />
      <path d="M40 46l4 4 8-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// মোট পরীক্ষার্থী (একই মোবাইল নম্বর একবার)
async function examTakers() {
  try {
    const r = await fetch(`${sbUrl}/rest/v1/rpc/count_exam_takers`, { method: "POST", headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" }, body: "{}", cache: "no-store" });
    return r.ok ? Number(await r.json()) || 0 : 0;
  } catch {
    return 0;
  }
}

export default async function HomePage() {
  const [jobs, recent, st, news, nJobs, takers, articles] = await Promise.all([
    sbGet<Job>("jobs", "is_featured=eq.true&order=created_at.desc&limit=3"),
    sbGet<Job>("jobs", "order=created_at.desc&limit=30"),
    getSettings(),
    sbGet<Row>("news", "order=created_at.desc&limit=5"),
    sbCount("jobs"),
    examTakers(),
    sbGet<Row>("articles", "order=created_at.desc&limit=3"),
  ]);
  // হোমপেজে শুধু চিহ্নিত (Featured) চাকরি দেখায়; একটাও না থাকলে অংশটি লুকানো থাকে
  const h = st.hero;
  const bn = (n: number) => n.toLocaleString("bn-BD");
  // "নতুন আপডেট": সর্বশেষ নিউজ, চাকরি ও আর্টিকেল একসাথে
  const updates = [
    ...news.map((n) => ({ href: `/news/${n.id}`, title: n.title, at: n.created_at || "" })),
    ...recent.filter((j) => !isClosed(j.deadline)).map((j) => ({ href: `/jobs/${j.id}`, title: j.org ? `${j.title}, ${j.org}` : j.title, at: j.created_at || "" })),
    ...articles.map((a) => ({ href: `/articles/${a.id}`, title: a.title, at: a.created_at || "" })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4);
  // শূন্য হলে ঘরটি দেখানো হয় না
  const stats = [
    { i: "mcq", v: bn(takers), n: takers, l: "জন পরীক্ষার্থী" },
    { i: "job", v: bn(nJobs), n: nJobs, l: "চাকরির বিজ্ঞপ্তি" },
    { i: "cv", v: `${bn(Number(st.counters.cv) || 0)}+`, n: Number(st.counters.cv) || 0, l: "জন CV তৈরি করেছেন" },
  ].filter((x) => x.n > 0);
  // Featured চাকরির পর বাকি চলমান চাকরি দিয়ে কলামটি ভরা হয়
  const listJobs = [...jobs.filter((j) => !isClosed(j.deadline)), ...recent.filter((j) => !isClosed(j.deadline) && !jobs.some((f) => f.id === j.id))].slice(0, 5);
  const heroD = safeHref(h.image) || "/hero-hospital.jpg";
  const heroM = safeHref(h.image_m) || safeHref(h.image) || "/hero-hospital-m.jpg";
  const top = news[0];

  return (
    <SiteShell ad={false}>
      <section className="xhero">
        <picture>
          <source media="(max-width: 860px)" srcSet={heroM} />
          <img className="xheroimg" src={heroD} width={2048} height={768} alt="" fetchPriority="high" />
        </picture>
        <div className="wrap xhgrid">
          <div>
            <span className="xpill">{h.pill}</span>
            <h1>{h.headline} <span className="gold">{h.highlight}</span></h1>
            <p className="xsub">{h.subline}</p>
            <HeroSearch placeholder={h.placeholder} />
          </div>
          <div />
        </div>
      </section>

      <section className="wrap">
        <div className="xfeat">
          {tiles.map((x) => (
            <Link key={x.href} href={x.href} className="xf">
              <span className="ic"><Icon name={x.icon} /></span>
              <span className="t">{x.t}</span>
              <span className="d">{x.d}</span>
              <span className="go"><Ico name="arrow" size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <div className="wrap" style={{ paddingTop: 16 }}><AdSlot position="home_middle" /></div>

      <section className="wrap" style={{ paddingTop: 12 }}>
        <div className={listJobs.length ? "hm-row" : "hm-row one"}>
          {listJobs.length > 0 && (
          <div className="hm-col hm-jobs">
            <div className="xph"><span style={{ display: "flex", gap: 10, alignItems: "center" }}><Ico name="star" size={22} fill />চলমান চাকরি</span><Link href="/jobs">সকল চাকরি দেখুন →</Link></div>
            <div className="xpb">
              {listJobs.map((j) => (
                <Link key={j.id} href={`/jobs/${j.id}`} className="job">
                  <OrgLogo src={j.logo_url} org={j.org} />
                  <span className="jm"><span className="jt font-bold">{j.title}</span><span className="jo font-bold">{j.org}{j.district ? <span className="jd"> · {j.district}</span> : null}</span></span>
                  <span className="jr">{isClosed(j.deadline) ? <span className="xdl dl-off">আবেদনের সময় শেষ</span> : <span className="xdl dl-on">আবেদনের শেষ তারিখ:<br /><b>{fmtDate(j.deadline)}</b></span>}</span>
                </Link>
              ))}
              <div style={{ textAlign: "center", marginTop: "auto", paddingTop: 8 }}><Link href="/jobs" className="xmore">আরও চাকরি দেখুন <Ico name="arrow" size={18} /></Link></div>
            </div>
          </div>
          )}
          <div className="hm-col hm-side">
            <div className="xcard" style={{ background: "#FDF4F9" }}>
              <h3><span style={{ display: "flex", gap: 8, alignItems: "center" }}><Ico name="mega" size={22} />নতুন আপডেট</span><Link href="/news" style={{ color: "#B0006D" }}>সকল দেখুন →</Link></h3>
              {updates.map((u) => (
                <Link key={u.href} href={u.href} className="xli"><i /><span className="hl font-bold">{u.title}</span></Link>
              ))}
              {updates.length === 0 && <p style={{ margin: 0, color: "#6B5863" }}>শীঘ্রই নতুন আপডেট আসছে।</p>}
            </div>
            <div className="xcv">
              <CvArt />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="big">প্রফেশনাল<br />CV তৈরি করুন</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
                  {st.cv.price && <span style={{ fontSize: 14 }}>মাত্র {st.cv.price} টাকায়</span>}
                  <Link href="/cv-service" className="xgold">এখনই করুন →</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: 10 }}>
        <div className="xstats" style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}>
          {stats.map((x) => (
            <div key={x.l} className="xstc"><span className="ic"><Icon name={x.i} /></span><b>{x.v}</b><span>{x.l}</span></div>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingTop: 10 }}>
        <div className="hm-row">
          <div className="hm-col hm-news">
          <div className="xcard" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px 4px" }}>
              <span style={{ display: "flex", gap: 10, alignItems: "center", fontSize: "clamp(24px,3vw,30px)", fontWeight: 800, color: "#8A0053" }}><Icon name="news" />সর্বশেষ নিউজ</span>
              <Link href="/news" style={{ color: "#B0006D", fontSize: 14 }}>সকল নিউজ দেখুন →</Link>
            </div>
            <div style={{ padding: "6px 14px 14px" }}>
              {top ? (
                <>
                  <Link href={`/news/${top.id}`} className="xnews">
                    <NewsImage className="ph" src={top.image_url} alt={top.title} markWidth={70} />
                    <span>
                      <span className="hl font-bold" style={{ display: "block" }}>{top.title}</span>
                      <span className="xd">{fmtDate(top.created_at)}</span>
                      {top.summary && <span className="xs">{top.summary}</span>}
                    </span>
                  </Link>
                  {news.slice(1, 4).map((n) => (
                    <Link key={n.id} href={`/news/${n.id}`} className="rw"><span className="hl font-bold">{n.title}</span><span className="mu">{fmtDate(n.created_at)}</span></Link>
                  ))}
                </>
              ) : <p style={{ textAlign: "center", color: "#6B5863" }}>শীঘ্রই নিউজ যোগ হবে।</p>}
            </div>
          </div>
          </div>
          <div className="hm-col">
          <div className="xsvc">
            <h3>আমাদের সেবা সমূহ</h3>
            {services.map((s) => (
              <Link key={s.href} href={s.href} className="xchk xchl"><span className="ck"><Ico name="check" size={13} stroke={3} /></span><span>{s.t}</span><span className="xar"><Ico name="arrow" size={16} /></span></Link>
            ))}
          </div>
            <div className="hm-promo">
              <span className="hm-ic"><Ico name="star" size={26} fill /></span>
              <b>ফ্রি মডেল টেস্ট</b>
              <p>MCQ ও কুইজ দিয়ে নিয়োগ পরীক্ষার প্রস্তুতি যাচাই করুন।</p>
              <Link href="/exam-preparation" className="xgold">পরীক্ষা দিন →</Link>
            </div>
          </div>
        </div>
      </section>

      {articles.length > 0 && (
        <section className="wrap" style={{ paddingTop: 10 }}>
          <div className="xcard">
            <h3><span style={{ display: "flex", gap: 8, alignItems: "center" }}><Ico name="doc" size={20} />সর্বশেষ আর্টিকেল</span><Link href="/articles">সকল আর্টিকেল →</Link></h3>
            <div className="hm-arts">
              {articles.map((a) => (
                <Link key={a.id} href={`/articles/${a.id}`}><b>{a.title}</b><span>{fmtDate(a.created_at)}</span></Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="wrap" style={{ paddingTop: 10 }}>
        <div className="xcard">
          <h3><span style={{ display: "flex", gap: 8, alignItems: "center" }}><Ico name="doc" size={20} />CV ও ক্যারিয়ার সার্ভিস</span><Link href="/cv-service">সকল সার্ভিস →</Link></h3>
          <div className="hm-tiles">
            {[["CV তৈরি", "পেশাদার ফরম্যাটে নতুন CV"], ["CV রিভিউ", "ভুল সংশোধন ও উন্নয়ন"], ["কভার লেটার", "পদ অনুযায়ী তৈরি"], ["চাকরিতে আবেদন", "অনলাইন আবেদন সহায়তা"]].map(([t, d]) => (
              <Link key={t} href="/cv-service"><b>{t}</b><span>{d}</span></Link>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap" style={{ paddingTop: 10, paddingBottom: 14 }}>
        <div className="xcard">
          <h3><span style={{ display: "flex", gap: 8, alignItems: "center" }}><Ico name="check" size={20} />পরীক্ষার প্রস্তুতি</span><Link href="/exam-preparation">সকল পরীক্ষা →</Link></h3>
          <div className="hm-chips">
            {["নার্সিং MCQ", "মেডিকেল ও হেলথ MCQ", "সরকারি চাকরির প্রস্তুতি", "আগের বছরের প্রশ্ন", "মডেল টেস্ট", "বিষয়ভিত্তিক কুইজ", "নার্সিং ভর্তি প্রস্তুতি"].map((t) => (
              <Link key={t} href="/exam-preparation">{t}</Link>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
