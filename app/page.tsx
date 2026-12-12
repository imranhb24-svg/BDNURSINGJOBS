import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "./components/SiteShell";
import AdSlot from "./components/AdSlot";
import Icon from "./components/icons";
import Ico from "./components/xicons";
import { HERO_ART, HERO_W, HERO_H, HERO_ART_M } from "./components/heroArt";
import { MARK_WHITE } from "./components/logoData";
import { getSettings } from "./lib/settings";
import { sbGet, sbCount, fmtDate, type Row } from "./lib/supabase";
import type { Job } from "./jobs/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bdnursingjobs | বাংলাদেশের নার্সদের চাকরি ও ক্যারিয়ার প্ল্যাটফর্ম",
  description: "সরকারি ও বেসরকারি নার্সিং চাকরির বিজ্ঞপ্তি, রেজাল্ট, নিউজ, CV তৈরি ও MCQ প্রস্তুতি এক জায়গায়।",
};

const tiles = [
  { icon: "job", href: "/jobs", t: "চাকরি", d: "সকল চাকরির বিজ্ঞপ্তি" },
  { icon: "cv", href: "/cv-service", t: "CV তৈরি ও ক্যারিয়ার সার্ভিস", d: "প্রফেশনাল CV তৈরি করুন" },
  { icon: "news", href: "/news", t: "নিউজ", d: "নতুন খবর ও আপডেট" },
  { icon: "res", href: "/results", t: "রেজাল্ট", d: "পরীক্ষার ফলাফল দেখুন" },
  { icon: "mcq", href: "/mcq", t: "MCQ পরীক্ষা", d: "অনলাইন প্রস্তুতি নিন" },
  { icon: "course", href: "/courses", t: "অনলাইন কোর্স", d: "দক্ষতা বাড়ান" },
];

const services = [
  "চাকরির বিজ্ঞপ্তি ও আবেদন সহায়তা",
  "প্রফেশনাল CV ও কভার লেটার",
  "MCQ প্রস্তুতি (শীঘ্রই আসছে)",
  "নার্সিং ক্যারিয়ার গাইডলাইন",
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

export default async function HomePage() {
  const [feat, latest, st, news, nJobs, nRes, nArt] = await Promise.all([
    sbGet<Job>("jobs", "is_featured=eq.true&order=created_at.desc&limit=3"),
    sbGet<Job>("jobs", "order=created_at.desc&limit=6"),
    getSettings(),
    sbGet<Row>("news", "order=created_at.desc&limit=5"),
    sbCount("jobs"), sbCount("results"), sbCount("articles"),
  ]);
  // চিহ্নিত (Featured) চাকরি আগে, বাকি জায়গা সর্বশেষ চাকরি দিয়ে পূরণ
  const jobs = [...feat, ...latest.filter((j) => !feat.some((f) => f.id === j.id))].slice(0, 3);
  const h = st.hero;
  const bn = (n: number) => n.toLocaleString("bn-BD");
  const stats = [
    { n: nJobs, l: "চাকরির বিজ্ঞপ্তি", i: "job" },
    { n: nRes, l: "রেজাল্ট", i: "res" },
    { n: nArt, l: "আর্টিকেল", i: "art" },
  ];
  const top = news[0];

  return (
    <SiteShell ad={false}>
      <section className="xhero">
        <picture>
          <source media="(max-width: 860px)" srcSet={HERO_ART_M} />
          <img className="xheroimg" src={HERO_ART} width={HERO_W} height={HERO_H} alt="" />
        </picture>
        <div className="wrap xhgrid">
          <div>
            <span className="xpill">{h.pill}</span>
            <h1>{h.headline} <span className="gold">{h.highlight}</span></h1>
            <p className="xsub">{h.subline}</p>
            <form action="/jobs" method="get" className="xhs">
              <Ico name="search" size={20} />
              <label htmlFor="hq" style={{ position: "absolute", left: -9999 }}>খুঁজুন</label>
              <input id="hq" name="q" placeholder={h.placeholder} />
              <button type="submit">খুঁজুন</button>
            </form>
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

      <div className="wrap" style={{ padding: "24px 24px 0" }}><AdSlot /></div>

      <section className="wrap" style={{ paddingTop: 24 }}>
        <div className="xg2">
          <div>
            <div className="xph"><span style={{ display: "flex", gap: 10, alignItems: "center" }}><Ico name="star" size={22} fill />Featured Jobs</span><Link href="/jobs">সকল চাকরি দেখুন →</Link></div>
            <div className="xpb">
              {jobs.map((j) => (
                <Link key={j.id} href={`/jobs?id=${j.id}`} className="job">
                  <span className="lg" style={{ borderRadius: "50%" }}>{j.title[0]}</span>
                  <span className="jm"><span className="jt">{j.title}</span><span className="jo">{j.org}{j.district ? ` · ${j.district}` : ""}</span></span>
                  <span className="jr"><span className="xdl">আবেদনের শেষ তারিখ:<br /><b>{fmtDate(j.deadline)}</b></span></span>
                </Link>
              ))}
              {jobs.length === 0 && <p style={{ textAlign: "center", color: "#6B5863" }}>শীঘ্রই নতুন বিজ্ঞপ্তি আসছে।</p>}
              <div style={{ textAlign: "center", marginTop: 8 }}><Link href="/jobs" className="xmore">আরও চাকরি দেখুন <Ico name="arrow" size={18} /></Link></div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="xcard" style={{ background: "#FDF4F9" }}>
              <h3><span style={{ display: "flex", gap: 8, alignItems: "center" }}><Ico name="mega" size={22} />নতুন আপডেট</span><Link href="/news" style={{ color: "#B0006D" }}>সকল দেখুন →</Link></h3>
              {news.slice(0, 5).map((n) => (
                <Link key={n.id} href={`/news?id=${n.id}`} className="xli"><i /><span>{n.title}</span></Link>
              ))}
              {news.length === 0 && <p style={{ margin: 0, color: "#6B5863" }}>শীঘ্রই নতুন আপডেট আসছে।</p>}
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

      {nJobs + nRes + nArt > 0 && (
        <section className="wrap" style={{ paddingTop: 22 }}>
          <div className="xstats">
            {stats.map((s) => (
              <div key={s.l} className="xstc"><span className="ic"><Icon name={s.i} /></span><b>{bn(s.n)}</b><span>{s.l}</span></div>
            ))}
          </div>
        </section>
      )}

      <section className="wrap" style={{ paddingTop: 22 }}>
        <div className="xg2">
          <div className="xcard" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px 6px" }}>
              <span style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 24, fontWeight: 700, color: "#8A0053" }}><Icon name="news" />সর্বশেষ নিউজ</span>
              <Link href="/news" style={{ color: "#B0006D", fontSize: 14 }}>সকল নিউজ দেখুন →</Link>
            </div>
            <div style={{ padding: "8px 20px 20px" }}>
              {top ? (
                <>
                  <Link href={`/news?id=${top.id}`} className="xnews">
                    {top.image_url ? <img className="ph" src={top.image_url} alt="" /> : <span className="ph"><img src={MARK_WHITE} alt="" style={{ width: 70 }} /></span>}
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: 21, fontWeight: 700, lineHeight: 1.45 }}>{top.title}</span>
                      <span className="mu" style={{ display: "block", margin: "6px 0" }}>{fmtDate(top.created_at)}</span>
                      {top.summary && <span style={{ display: "block", color: "#4B3A45", lineHeight: 1.7 }}>{top.summary}</span>}
                    </span>
                  </Link>
                  {news.slice(1, 4).map((n) => (
                    <Link key={n.id} href={`/news?id=${n.id}`} className="rw"><span>{n.title}</span><span className="mu">{fmtDate(n.created_at)}</span></Link>
                  ))}
                </>
              ) : <p style={{ textAlign: "center", color: "#6B5863" }}>শীঘ্রই নিউজ যোগ হবে।</p>}
            </div>
          </div>

          <div className="xsvc">
            <h3>আমাদের সেবা সমূহ</h3>
            {services.map((s) => (
              <div key={s} className="xchk"><span className="ck"><Ico name="check" size={13} stroke={3} /></span><span>{s}</span></div>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
