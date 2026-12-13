import type { Metadata } from "next";
import SiteShell from "../components/SiteShell";
import JobsList, { type JobRow } from "./JobsList";
import JobDetailView from "./JobDetailView";
import { itemMeta } from "../lib/seo";
import { HERO_ART, HERO_W, HERO_H, HERO_ART_M } from "../components/heroArt";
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
          <picture>
            <source media="(max-width: 860px)" srcSet={HERO_ART_M} />
            <img className="jp-heroimg" src={HERO_ART} width={HERO_W} height={HERO_H} alt="" />
          </picture>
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
