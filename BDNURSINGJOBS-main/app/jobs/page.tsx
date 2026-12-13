import type { Metadata } from "next";
import SiteShell from "../components/SiteShell";
import JobsList, { type JobRow } from "./JobsList";
import JobDetailView from "./JobDetailView";
import { itemMeta } from "../lib/seo";
import { fetchJobs, fetchDistricts, PAGE_SIZE, TYPES, SORTS } from "./query";
import { jpCss } from "./jobsCss";

export const dynamic = "force-dynamic";

const baseMeta: Metadata = {
  title: "নার্সিং চাকরির নিয়োগ বিজ্ঞপ্তি | Bdnursingjobs",
  description: "বাংলাদেশের সরকারি ও বেসরকারি নার্সিং চাকরির সর্বশেষ নিয়োগ বিজ্ঞপ্তি।",
};

export async function generateMetadata({ searchParams }: { searchParams?: Promise<{ id?: string }> }): Promise<Metadata> {
  const sp = searchParams ? await searchParams : undefined;
  return itemMeta("jobs", sp?.id, "/jobs", baseMeta);
}

type SP = { q?: string; type?: string; district?: string; sort?: string; page?: string; id?: string };

const fmt = (d?: string | null) => {
  if (!d) return "";
  const x = new Date(d);
  return isNaN(x.getTime()) ? "" : x.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });
};

export default async function JobsPage({ searchParams }: { searchParams?: Promise<SP> }) {
  const sp = (searchParams ? await searchParams : undefined) ?? {};
  if (sp.id) return <JobDetailView id={sp.id} />;

  const q = (sp.q ?? "").slice(0, 80);
  const type = TYPES.includes(sp.type ?? "") ? sp.type! : "সব";
  const district = (sp.district ?? "").slice(0, 60);
  const sort = SORTS.some((s) => s.k === sp.sort) ? sp.sort! : "latest";
  const reqPage = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const [res, districts] = await Promise.all([fetchJobs({ q, type, district, sort, page: reqPage }), fetchDistricts()]);
  const now = Date.now();
  const rows: JobRow[] = res.jobs.map((j) => ({
    ...j,
    isNew: !!j.created_at && now - new Date(j.created_at).getTime() < 3 * 86400e3,
    pubText: fmt(j.created_at),
    dlText: fmt(j.deadline),
  }));
  const pages = Math.max(1, Math.ceil(res.total / PAGE_SIZE));

  return (
    <SiteShell>
      <style>{jpCss}</style>
      <div className="jp">
        <section className="jp-hero">
          <svg className="jp-bld" viewBox="0 0 300 220" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
            <defs><pattern id="jpw" width="22" height="26" patternUnits="userSpaceOnUse"><rect x="5" y="6" width="11" height="14" rx="1.5" fill="#fff" /></pattern></defs>
            <path d="M20 220V70l60-26h120l60 26v150z" fill="#fff" opacity=".35" />
            <rect x="40" y="62" width="220" height="158" fill="url(#jpw)" opacity=".5" />
            <rect x="128" y="20" width="44" height="40" fill="#fff" opacity=".4" /><path d="M150 26v28M136 40h28" stroke="#B0006D" strokeWidth="5" opacity=".6" />
          </svg>
          <img className="jp-heroimg" src="/jobs-hero.jpg" width={928} height={660} alt="" />
          <div className="jp-yc" aria-hidden="true"><span>Your</span><span>Career</span><span className="g">Our Priority</span></div>
          <div className="wrap">
            <h1>নার্সিং চাকরির নিয়োগ বিজ্ঞপ্তি</h1>
            <p className="jp-sub">আপনার স্বপ্নের চাকরি খুঁজুন এখনই!</p>
          </div>
        </section>
        <section className="wrap">
          <JobsList
            jobs={rows}
            total={res.total}
            page={res.page}
            pages={pages}
            districts={districts}
            q={q}
            type={type}
            district={district}
            sort={sort}
            error={res.error}
          />
        </section>
      </div>
    </SiteShell>
  );
}
