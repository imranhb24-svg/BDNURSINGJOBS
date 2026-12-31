"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Ico from "./xicons";
import Icon from "../account/Icon";
import "./menu.css";
import { LOGO, LOGO_W, LOGO_H } from "./logoData";

type Item = { href: string; label: string; sub?: [string, string][] };
export const nav: Item[] = [
  { href: "/", label: "হোম" },
  { href: "/jobs", label: "চাকরি", sub: [["সকল চাকরি", "/jobs"], ["সরকারি চাকরি", "/jobs?type=সরকারি"], ["বেসরকারি চাকরি", "/jobs?type=বেসরকারি"], ["এনজিও", "/jobs?type=এনজিও"], ["বিদেশে চাকরি", "/jobs?type=বিদেশে"]] },
  { href: "/cv-service", label: "CV তৈরি", sub: [["CV তৈরি", "/cv-service"], ["কভার লেটার", "/cv-service"], ["আবেদন সেবা", "/cv-service"]] },
  { href: "/news", label: "নিউজ" },
  { href: "/results", label: "রেজাল্ট" },
  { href: "/exam-preparation", label: "বিষয়ভিত্তিক MCQ", sub: [["বিষয়ভিত্তিক MCQ", "/exam-preparation?tab=read"], ["মডেল টেস্ট", "/exam-preparation?tab=exam"]] },
  { href: "/articles", label: "আরও", sub: [["অনলাইন কোর্স", "/courses"], ["আর্টিকেল", "/articles"], ["যোগাযোগ", "/contact"], ["আমাদের সম্পর্কে", "/about"]] },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = usePathname() || "/";
  const on = (h: string) => (h === "/" ? path === "/" : h === "/articles" ? false : path.startsWith(h));
  const item = (t: string, h: string, c: string, full?: boolean) => {
    const A: any = full ? "a" : Link;
    const icon: any = h === "/" ? "home" : h.startsWith("/jobs") ? "job" : h.startsWith("/exam") ? "book" : h === "/contact" ? "help" : h === "/account" ? "user" : "star";
    return <A key={t} href={h} className={`mi ${c}`}><Icon n={icon} s={19} />{t}<i>›</i></A>;
  };
  return (
    <header className="xhdr">
      <div className="wrap xbar">
        <Link href="/" className="xlogo" aria-label="BDNursingJobs হোম">
          <img src={LOGO} width={LOGO_W} height={LOGO_H} alt="BDNursingJobs" style={{ display: "block" }} />
          <small style={{ display: "block", marginTop: -6, lineHeight: 1.1 }}>Built for Your Career.</small>
        </Link>
        <nav className="xnav">
          {nav.map((l) =>
            l.sub ? (
              <div key={l.label} className="xdd">
                <Link href={l.href} className={on(l.href) ? "on" : ""}>{l.label}<Ico name="chev" size={14} /></Link>
                <div className="xdm">{l.sub.map(([t, h]) => h.startsWith("/exam") ? <a key={t} href={h}>{t}</a> : <Link key={t} href={h}>{t}</Link>)}</div>
              </div>
            ) : (
              <Link key={l.label} href={l.href} className={on(l.href) ? "on" : ""}>
                {l.href === "/" && <Ico name="home" size={17} />}{l.label}
              </Link>
            )
          )}
        </nav>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href="/jobs" className="xsrch" aria-label="চাকরি খুঁজুন"><Ico name="search" size={20} /></Link>
          <button className="xburger" aria-label="মেনু" aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg width="24" height="24" viewBox="0 0 26 26" aria-hidden="true">
              <path d={open ? "M5 5l16 16M21 5L5 21" : "M3 6h20M3 13h20M3 20h20"} stroke="#B0006D" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      <nav className={open ? "xmnav open" : "xmnav"} onClick={() => setOpen(false)}>
        {nav.map((l) => (
          <div key={l.label}>
            {item(l.label, l.href, on(l.href) ? "on" : "")}
            {l.href === "/exam-preparation" && item("মডেল টেস্ট", "/exam-preparation?tab=exam", "sub", true)}
            {l.sub && l.href === "/jobs" && l.sub.slice(1).map(([t, h]) => item(t, h, "sub"))}
          </div>
        ))}
        {item("যোগাযোগ", "/contact", "")}
        {item("লগইন / প্রোফাইল", "/account", "")}
      </nav>
    </header>
  );
}
