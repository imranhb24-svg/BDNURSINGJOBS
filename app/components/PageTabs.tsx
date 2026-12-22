import Link from "next/link";

const TABS = [
  { href: "/jobs", t: "চাকরি", d: "M3 8h18v12H3zM9 8V5h6v3M3 13h18" },
  { href: "/news", t: "নিউজ", d: "M4 5h16v14H4zM8 9h8M8 13h8" },
  { href: "/results", t: "ফলাফল", d: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" },
  { href: "/exam-preparation", t: "পরীক্ষার প্রস্তুতি", d: "M5 20V10M12 20V4M19 20v-7" },
  { href: "/courses", t: "কোর্স", d: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5" },
  { href: "/articles", t: "আর্টিকেল", d: "M6 3h9l4 4v14H6zM9 12h7M9 16h7" },
  { href: "/career-services", t: "ক্যারিয়ার", d: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" },
];

// পরীক্ষার প্রস্তুতি পাতার মতো ট্যাব বার। চালু পাতাটি সবার আগে থাকে।
export default function PageTabs({ active }: { active?: string }) {
  const list = [...TABS].sort((a, b) => Number(b.href === active) - Number(a.href === active));
  return (
    <nav className="ptabs" aria-label="বিভাগ">
      {list.map((x) => (
        <Link key={x.href} href={x.href} aria-current={x.href === active ? "page" : undefined}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={x.d} /></svg>
          {x.t}
        </Link>
      ))}
    </nav>
  );
}
