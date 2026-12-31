"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import "./menu.css";

const MODEL = "/exam-preparation?tab=" + encodeURIComponent("মডেল টেস্ট");
const ICON = {
  home: "M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10",
  job: "M4 8h16v12H4zM9 8V5h6v3M4 13h16",
  mcq: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  model: "M9 4h6v3H9zM7 5H5v16h14V5h-2M8.5 14l2.5 2.5 4.5-5",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};
const MORE: [string, string, string][] = [
  ["লগইন", "/account", "M14 4h6v16h-6M4 12h11M11 8l4 4-4 4"],
  ["ফলাফল", "/results", "M5 3h14v18H5zM8.5 12l2.5 2.5 4.5-5"],
  ["CV তৈরি", "/cv-service", "M6 3h9l4 4v14H6zM9 12h7M9 16h7"],
  ["নার্সিং শিক্ষা", "/courses", "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"],
  ["নার্সিং সংবাদ", "/news", "M4 5h13v14H4zM17 9h3v10h-3M7 9h7M7 13h7M7 16h4"],
  ["ক্যারিয়ার গাইডলাইন", "/articles", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z"],
  ["যোগাযোগ", "/contact", "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4c0 1-1 2-2 2A15 15 0 0 1 3 6c0-1 1-2 2-2z"],
];

const Svg = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// শুধু মোবাইলে দেখায় (CSS)। পরীক্ষার পাতা থেকে বেরোতে সাধারণ <a>, যাতে চলমান পরীক্ষায় সতর্কবার্তা আসে।
export default function BottomNav() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("");
  const [tapped, setTapped] = useState(""); // চাপ দেওয়ার সাথে সাথে হাইলাইট
  const [member, setMember] = useState(false);
  // লগইন বা লগআউট হলে পঞ্চম বাটন বদলে যায়
  useEffect(() => {
    const check = () => fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"action":"me"}' })
      .then((r) => r.json()).then((d) => setMember(!!d.id)).catch(() => {});
    check();
    window.addEventListener("bnj-auth", check);
    return () => window.removeEventListener("bnj-auth", check);
  }, [path]);
  useEffect(() => {
    const clear = () => setTapped("");
    clear();
    window.addEventListener("pageshow", clear);
    return () => window.removeEventListener("pageshow", clear);
  }, [path, tab]);
  useEffect(() => {
    const read = () => setTab(new URLSearchParams(window.location.search).get("tab") || "");
    read();
    window.addEventListener("bnj-tab", read);
    window.addEventListener("popstate", read);
    return () => { window.removeEventListener("bnj-tab", read); window.removeEventListener("popstate", read); };
  }, [path]);
  const exam = path.startsWith("/exam-preparation");
  const model = exam && (tab === "মডেল টেস্ট" || tab === "exam");
  const more = open || MORE.some(([, h]) => path.startsWith(h));
  const items: [string, string, string, boolean][] = [
    ["হোম", "/", ICON.home, path === "/"],
    ["চাকরি", "/jobs", ICON.job, path.startsWith("/jobs")],
    ["MCQ", "/exam-preparation?tab=read", ICON.mcq, exam && !model],
    ["মডেল টেস্ট", MODEL, ICON.model, model],
  ];
  const A: any = exam ? "a" : Link;
  // পরীক্ষার পাতার তালিকায় থাকলে রিলোড ছাড়াই ট্যাব বদলায়
  const go = (e: React.MouseEvent, href: string) => {
    setOpen(false);
    setTapped(href);
    if (!exam || !href.includes("?tab=")) return;
    const to = href === MODEL ? "মডেল টেস্ট" : "বাংলা";
    if (!window.dispatchEvent(new CustomEvent("bnj-go", { detail: to, cancelable: true }))) { e.preventDefault(); setTapped(""); }
  };
  return (
    <>
      {open && <div className="bnv-shade" onClick={() => setOpen(false)} />}
      {open && <div className="bnv-more">{MORE.map(([t, h, d]) => <A key={h} href={h} onClick={(e: React.MouseEvent) => go(e, h)}><Svg d={d} /><span>{t}</span></A>)}</div>}
      <nav className="bnv" aria-label="প্রধান মেনু">
        {items.map(([t, h, d, on]) => <A key={t} href={h} onClick={(e: React.MouseEvent) => go(e, h)} className={(tapped ? tapped === h : on && !open) ? "on" : ""} aria-current={on ? "page" : undefined}><Svg d={d} /><span>{t}</span></A>)}
        {member ? <A href="/account" className={path.startsWith("/account") ? "on" : ""}><Svg d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6" /><span>প্রোফাইল</span></A> : <button type="button" className={more && !tapped ? "on" : ""} aria-expanded={open} onClick={() => setOpen(!open)}><Svg d={ICON.more} /><span>আরও</span></button>}
      </nav>
    </>
  );
}
