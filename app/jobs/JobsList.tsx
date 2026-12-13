"use client";
import Link from "next/link";
import { useState } from "react";
import AdSlot from "../components/ManagedAdSlot";
import ShareBar from "../components/ShareBar";
import OrgLogo from "../components/OrgLogo";
import type { Job } from "./data";

const types = ["সব", "সরকারি", "বেসরকারি", "এনজিও", "বিদেশে"];

function fmt(d: string | null) {
  if (!d) return "—";
  const x = new Date(d);
  return isNaN(x.getTime()) ? "—" : x.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
}

export default function JobsList({ jobs, initialQ = "", initialType = "সব" }: { jobs: Job[]; initialQ?: string; initialType?: string }) {
  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState(types.includes(initialType) ? initialType : "সব");
  const [district, setDistrict] = useState("সব জেলা");
  const districts = ["সব জেলা", ...Array.from(new Set(jobs.map((j) => j.district).filter(Boolean) as string[]))];

  const list = jobs.filter(
    (j) =>
      (type === "সব" || j.type === type) &&
      (district === "সব জেলা" || j.district === district) &&
      (q.trim() === "" || (j.title + " " + j.org + " " + (j.district ?? "")).toLowerCase().includes(q.trim().toLowerCase()))
  );

  return (
    <section className="wrap">
      <div className="filters">
        <label htmlFor="jq" style={{ position: "absolute", left: -9999 }}>পদের নাম</label>
        <input id="jq" className="fi" style={{ flex: "2 1 240px" }} placeholder="পদ বা প্রতিষ্ঠানের নাম লিখুন" value={q} onChange={(e) => setQ(e.target.value)} />
        <label htmlFor="jd" style={{ position: "absolute", left: -9999 }}>জেলা</label>
        <select id="jd" className="fi" value={district} onChange={(e) => setDistrict(e.target.value)}>
          {districts.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "20px 0" }}>
        {types.map((t) => (
          <button key={t} className={t === type ? "pill on" : "pill"} onClick={() => setType(t)}>{t}</button>
        ))}
      </div>

      <p style={{ margin: "0 0 16px", color: "#6B5863" }}>{list.length.toLocaleString("bn-BD")}টি বিজ্ঞপ্তি পাওয়া গেছে</p>

      {list.map((j, i) => (
        <div key={j.id}>
          <div style={{ display: "flex", gap: 8, alignItems: "stretch", marginBottom: 12 }}>
          <Link href={`/jobs?id=${j.id}`} className="job" style={{ flex: 1, minWidth: 0, marginBottom: 0 }}>
            <OrgLogo src={j.logo_url} org={j.org} />
            <span className="jm">
              <span className="jt font-bold">{j.title}</span>
              <span className="jo font-bold">{j.org}{j.district ? <span className="jd"> · {j.district}</span> : null}</span>
            </span>
            <span className="jr">
              <span className="tg">{j.type}</span>
              <span className="dl">শেষ: {fmt(j.deadline)}</span>
            </span>
          </Link>
          <ShareBar path={`/jobs?id=${j.id}`} title={j.title} variant="compact" />
          </div>
          {i === 2 && <div style={{ margin: "20px 0" }}><AdSlot position="list_inline" /></div>}
        </div>
      ))}

      {list.length === 0 && (
        <div className="panel" style={{ textAlign: "center", color: "#6B5863" }}>
          {jobs.length === 0 ? "এখনো কোনো বিজ্ঞপ্তি যোগ করা হয়নি।" : "কোনো বিজ্ঞপ্তি পাওয়া যায়নি। অন্য ফিল্টার চেষ্টা করুন।"}
        </div>
      )}
    </section>
  );
}
