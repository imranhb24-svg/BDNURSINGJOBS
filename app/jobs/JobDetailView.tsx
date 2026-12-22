import Link from "next/link";
import SiteShell, { AdSlot } from "../components/SiteShell";
import PageHead from "../components/PageHead";
import ShareBar from "../components/ShareBar";
import OrgLogo from "../components/OrgLogo";
import { sbGet, fmtDate } from "../lib/supabase";
import { waLink } from "../site";
import type { Job } from "./data";

const P = { fill: "none", stroke: "#B0006D", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const W = { ...P, stroke: "#fff" } as const;
const R = { ...P, stroke: "#DC2626" } as const;
const icons: Record<string, (p: Record<string, any>) => React.ReactNode> = {
  org: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...p}><path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 10h4a1 1 0 0 1 1 1v10M3 21h18M8 8h3M8 12h3M8 16h3" /></svg>,
  type: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...p}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></svg>,
  pin: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...p}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
  money: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...p}><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6.5 9.5v.01M17.5 14.5v.01" /></svg>,
  users: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.4c1.8.7 3 2.5 3 4.6" /></svg>,
  cal: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  edu: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...p}><path d="M2 9l10-5 10 5-10 5-10-5zM6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" /></svg>,
  apply: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
};

function Box({ ic, label, value, cls = "" }: { ic: string; label: string; value: string; cls?: string }) {
  const stroke = cls === "vac" ? W : cls === "dead" ? R : P;
  return (
    <div className={`jb ${cls}`.trim()}>
      <span className="ji">{icons[ic](stroke)}</span>
      <span style={{ minWidth: 0 }}><small>{label}</small><b>{value}</b></span>
    </div>
  );
}

export default async function JobDetailView({ id }: { id: string }) {
  const job = /^\d+$/.test(id) ? (await sbGet<Job>("jobs", `id=eq.${id}&limit=1`))[0] : undefined;

  if (!job) {
    return (
      <SiteShell>
        <PageHead title="বিজ্ঞপ্তি পাওয়া যায়নি" crumb="চাকরি" />
        <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
          <div className="panel"><Link href="/jobs" style={{ color: "#B0006D", fontWeight: 600 }}>← সব চাকরি দেখুন</Link></div>
        </section>
      </SiteShell>
    );
  }

  const vac = (job.vacancies ?? "").toString().trim();
  const showDesc = !!job.description && (!!job.qualification || !!job.how_to_apply);
  const j = job as any;
  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.description, job.qualification, job.how_to_apply].filter(Boolean).join("\n") || job.title,
    datePosted: String(j.published_on || j.created_at || "").slice(0, 10),
    validThrough: job.deadline ? `${String(job.deadline).slice(0, 10)}T23:59:59+06:00` : undefined,
    hiringOrganization: { "@type": "Organization", name: job.org },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: job.district || undefined, addressCountry: "BD" } },
  }).replace(/</g, "\\u003c");
  return (
    <SiteShell>
      {job.type !== "বিদেশে" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />}
      <PageHead title={job.title} crumb="চাকরি" />
      <section className="wrap" style={{ marginTop: -28, position: "relative" }}>
        <div className="panel jpanel">
          <div className="shrow" style={{ marginBottom: 10 }}>
            <span className="jhead"><OrgLogo src={job.logo_url} org={job.org} size={40} /><b className="font-bold">{job.org}</b></span>
            <ShareBar path={`/jobs/${job.id}`} title={job.title} />
          </div>
          <div className="jg">
            <Box ic="org" label="প্রতিষ্ঠান" value={job.org} />
            <Box ic="type" label="ধরন" value={job.type} />
            <Box ic="pin" label="জেলা" value={job.district || "—"} />
            <Box ic="money" label="বেতন" value={job.salary || "—"} />
            {vac && <Box ic="users" label="পদসংখ্যা" value={vac} cls="vac" />}
            <Box ic="cal" label="আবেদনের শেষ তারিখ" value={fmtDate(job.deadline)} cls="dead" />
          </div>

          {job.qualification && (
            <div className="jsec"><h2>{icons.edu(P)}শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা</h2><p>{job.qualification}</p></div>
          )}
          {job.description && (
            <div className="jsec">{showDesc && <h2>বিস্তারিত বিবরণ</h2>}<p>{job.description}</p></div>
          )}
          <div className="jsec">
            <h2>{icons.apply(P)}আবেদন প্রক্রিয়া</h2>
            {job.how_to_apply && <p style={{ marginBottom: 14 }}>{job.how_to_apply}</p>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {job.apply_url && <a className="btnp" href={job.apply_url} target="_blank" rel="noopener noreferrer">আবেদন করুন</a>}
              <a className="btno" href={waLink(`আমি এই চাকরিতে আবেদন করতে চাই: ${job.title} (${job.org})`)} target="_blank" rel="noopener noreferrer">আমাদের মাধ্যমে আবেদন করুন</a>
            </div>
          </div>
        </div>
        <div style={{ margin: "20px 0" }}><AdSlot position="detail_inline" /></div>
      </section>
    </SiteShell>
  );
}
