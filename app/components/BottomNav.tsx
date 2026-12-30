"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const MODEL = "/exam-preparation?tab=" + encodeURIComponent("মডেল টেস্ট");
const ICON = {
  home: "M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10",
  job: "M4 8h16v12H4zM9 8V5h6v3M4 13h16",
  mcq: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  model: "M9 4h6v3H9zM7 5H5v16h14V5h-2M8.5 14l2.5 2.5 4.5-5",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};
const MORE: [string, string][] = [["ফলাফল", "/results"], ["CV তৈরি", "/cv-service"], ["নার্সিং শিক্ষা", "/courses"], ["নার্সিং সংবাদ", "/news"], ["ক্যারিয়ার গাইডলাইন", "/articles"], ["যোগাযোগ", "/contact"]];

const Svg = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// শুধু মোবাইলে দেখায় (CSS)। সাধারণ <a> ব্যবহার করা হয়েছে যাতে একই পাতার ভেতরেও ট্যাব ঠিকমতো খোলে।
export default function BottomNav() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("");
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
  return (
    <>
      {open && <div className="bnv-shade" onClick={() => setOpen(false)} />}
      {open && <div className="bnv-more">{MORE.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</div>}
      <nav className="bnv" aria-label="প্রধান মেনু">
        {items.map(([t, h, d, on]) => <a key={t} href={h} className={on && !open ? "on" : ""} aria-current={on ? "page" : undefined}><Svg d={d} /><span>{t}</span></a>)}
        <button type="button" className={more ? "on" : ""} aria-expanded={open} onClick={() => setOpen(!open)}><Svg d={ICON.more} /><span>আরও</span></button>
      </nav>
    </>
  );
}
