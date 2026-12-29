"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export type Course = { id: number | string; title: string; summary?: string | null; body?: string | null; image_url?: string | null; category?: string | null; link?: string | null; badges?: string | null };

// বিবরণে "## নাম" দিয়ে শুরু করলে সেটা আলাদা লেসন হয়
function lessons(body: string) {
  const parts = body.replace(/\r/g, "").split(/^##\s*/m);
  const intro = parts.shift()!.trim();
  const list = parts.map((p) => {
    const [name, ...rest] = p.split("\n");
    return { name: name.trim(), text: rest.join("\n").trim() };
  });
  if (!list.length && intro) return { intro: "", list: [{ name: "কোর্সের বিষয়বস্তু", text: intro }] };
  return { intro, list };
}
const YT = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})\S*$/;

function Content({ text }: { text: string }) {
  return (
    <div className="cv-text">
      {text.split("\n").map((l, i) => {
        const v = l.trim().match(YT);
        return v ? <iframe key={i} src={`https://www.youtube-nocookie.com/embed/${v[1]}`} title="ভিডিও" allowFullScreen loading="lazy" /> : <p key={i}>{l}</p>;
      })}
    </div>
  );
}

export default function CourseView({ course }: { course: Course }) {
  const { intro, list } = lessons(course.body || "");
  const key = `course-${course.id}`;
  const [joined, setJoined] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [open, setOpen] = useState(0);
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(key) || "null");
      if (s) { setJoined(true); setDone(s.done || []); }
    } catch {}
  }, [key]);
  const save = (d: string[]) => { setDone(d); try { localStorage.setItem(key, JSON.stringify({ done: d })); } catch {} };
  const enroll = () => { setJoined(true); save(done); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const count = list.filter((l) => done.includes(l.name)).length;
  const pct = list.length ? Math.round((count / list.length) * 100) : 0;
  const tags = (course.badges || "").split(",").map((t) => t.trim()).filter(Boolean);
  const bn = (n: number) => n.toLocaleString("bn-BD");

  return (
    <div className="cv">
      <div className="cv-card">
        {course.image_url && <img className="cv-cover" src={course.image_url} alt={course.title} />}
        <span className="mc-badges">{[course.category, ...tags].filter(Boolean).map((t) => <span key={t!}>{t}</span>)}</span>
        {course.summary && <p className="cv-sum">{course.summary}</p>}
        {joined ? (
          <>
            <b className="cv-ok">✓ আপনি এনরোল করেছেন</b>
            <div className="cv-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
            <small>{bn(list.length)}টির মধ্যে {bn(count)}টি লেসন শেষ ({bn(pct)}%)</small>
            {course.link && /^https?:\/\//.test(course.link) && <a className="mc-btn" href={course.link} target="_blank" rel="noopener noreferrer">ক্লাস / রিসোর্স খুলুন →</a>}
          </>
        ) : (
          <button type="button" className="mc-btn" onClick={enroll}>এনরোল করুন →</button>
        )}
      </div>

      {!joined && (
        <div className="cv-card">
          <h2>এনরোল করলে যা পাবেন</h2>
          <ul>
            <li>{bn(list.length)}টি লেসন, ধাপে ধাপে সাজানো</li>
            <li>কোন লেসন শেষ করলেন তার অগ্রগতি</li>
            <li>বিষয়ভিত্তিক মডেল টেস্ট দেওয়ার সুযোগ</li>
          </ul>
        </div>
      )}
      {intro && <div className="cv-card"><h2>কোর্স পরিচিতি</h2><Content text={intro} /></div>}

      <div className="cv-card">
        <h2>কোর্স কারিকুলাম</h2>
        {list.length === 0 && <p>লেসন শীঘ্রই যোগ হবে।</p>}
        {list.map((l, i) => (
          <div key={i} className="cv-lesson">
            <button type="button" aria-expanded={joined && open === i} onClick={() => (joined ? setOpen(open === i ? -1 : i) : enroll())}>
              <i>{done.includes(l.name) ? "✓" : bn(i + 1)}</i>
              <span>{l.name}</span>
              <em>{joined ? (open === i ? "−" : "+") : "🔒"}</em>
            </button>
            {joined && open === i && (
              <div>
                <Content text={l.text} />
                <button type="button" className="cv-done" onClick={() => save(done.includes(l.name) ? done.filter((d) => d !== l.name) : [...done, l.name])}>
                  {done.includes(l.name) ? "শেষ হয়নি হিসেবে রাখুন" : "✓ লেসনটি শেষ করেছি"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {joined && <div className="mc-end"><span>প্রস্তুতি যাচাই করতে মডেল টেস্ট দিন</span><Link href="/exam-preparation">পরীক্ষা দিন →</Link></div>}
    </div>
  );
}
