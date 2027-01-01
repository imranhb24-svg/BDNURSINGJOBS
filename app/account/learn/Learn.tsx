"use client";
import { useEffect, useState } from "react";
import { bn } from "../../lib/mcq";

type Q = { k: string; question: string; a: string; b: string; c: string; d: string; correct: "a" | "b" | "c" | "d"; selected: "a" | "b" | "c" | "d" | null; explanation: string | null; subject: string; topic: string; attempt: string; at: string; done: boolean };
const ERR: Record<string, string> = { login: "এই সুবিধার জন্য আগে লগইন করুন।", premium: "এটি প্রিমিয়াম সদস্যদের সুবিধা। প্রোফাইল থেকে Premium নিন বা নবায়ন করুন।" };
const TITLE: Record<string, string> = { explain: "বিস্তারিত প্রশ্নের ব্যাখ্যা", stats: "পারফরম্যান্স বিশ্লেষণ", wrong: "ভুল প্রশ্ন পুনরায় অনুশীলন" };
const box = { background: "#fff", border: "1px solid #f0bfe3", borderRadius: 14, padding: 12, marginTop: 10 };
const pct = (a: number, b: number) => (b ? Math.round((a * 100) / b) : 0);
const call = (done?: string) => fetch("/api/learn", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ done }) }).then((r) => r.json());

export default function Learn() {
  const [v, setV] = useState("explain");
  const [items, setItems] = useState<Q[] | null>(null);
  const [err, setErr] = useState("");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [limit, setLimit] = useState(20);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("v") || "";
    if (TITLE[q]) setV(q);
    call().then((d) => (d.items ? setItems(d.items) : setErr(ERR[d.error] || "তথ্য লোড হয়নি।"))).catch(() => setErr("তথ্য লোড হয়নি।"));
  }, []);

  const head = <h2 style={{ color: "#7a0050", fontSize: 20 }}>{TITLE[v]}</h2>;
  if (err) return <>{head}<div style={box}>{err} <a href="/account">প্রোফাইলে যান</a></div></>;
  if (!items) return <>{head}<p>লোড হচ্ছে...</p></>;

  if (v === "stats") {
    const answered = items.filter((x) => x.selected);
    const ok = answered.filter((x) => x.selected === x.correct).length;
    const group = (key: (x: Q) => string) => {
      const m = new Map<string, [number, number]>();
      items.forEach((x) => { const g = m.get(key(x)) || [0, 0]; m.set(key(x), [g[0] + (x.selected === x.correct ? 1 : 0), g[1] + 1]); });
      return [...m].map(([name, [c, t]]) => ({ name, c, t, p: pct(c, t) }));
    };
    const line = (x: { name: string; c: number; t: number; p: number }) => <div key={x.name} style={{ marginTop: 8 }}>{x.name}: {bn(x.p)}% ({bn(x.c)}/{bn(x.t)})<progress max={100} value={x.p} style={{ width: "100%", accentColor: "#b0006d" }} /></div>;
    const weak = group((x) => `${x.subject} · ${x.topic}`).filter((x) => x.p < 60).sort((a, b) => a.p - b.p).slice(0, 5);
    const trend = group((x) => x.attempt).slice(0, 10).reverse().map((x, i) => ({ ...x, name: `পরীক্ষা ${bn(i + 1)}` }));
    return <>{head}
      {!items.length ? <div style={box}>এখনো কোনো পরীক্ষার ফলাফল নেই।</div> : <>
        <div style={box}>উত্তর দেওয়া {bn(answered.length)}টির মধ্যে সঠিক <b>{bn(pct(ok, answered.length))}%</b>, ভুল <b>{bn(answered.length ? 100 - pct(ok, answered.length) : 0)}%</b>। উত্তর দেননি {bn(items.length - answered.length)}টি।</div>
        <div style={box}><b>বিষয়ভিত্তিক</b>{group((x) => x.subject).map(line)}</div>
        <div style={box}><b>দুর্বল টপিক (৬০%-এর নিচে)</b>{weak.length ? weak.map(line) : <p>কোনো দুর্বল টপিক পাওয়া যায়নি।</p>}</div>
        <div style={box}><b>সাম্প্রতিক পরীক্ষায় অগ্রগতি</b>{trend.map(line)}</div>
      </>}
    </>;
  }

  // প্রতিটি প্রশ্নের সর্বশেষ উত্তর (তালিকা নতুন থেকে পুরনো)
  const seen = new Set<string>();
  const latest = items.filter((x) => (v === "wrong" && !x.selected) || seen.has(x.k) ? false : !!seen.add(x.k));
  const list = v === "wrong" ? latest.filter((x) => x.selected !== x.correct && (!x.done || picked[x.k])) : latest;
  const answer = (x: Q, o: string) => {
    setPicked((p) => ({ ...p, [x.k]: o }));
    if (o === x.correct) call(x.k).catch(() => {});
  };
  return <>{head}
    {!list.length && <div style={box}>{v === "wrong" ? "দারুণ! অনুশীলনের মতো কোনো ভুল প্রশ্ন নেই।" : "আগে একটি পরীক্ষা দিন, তারপর এখানে ব্যাখ্যা দেখতে পাবেন।"}</div>}
    {list.slice(0, limit).map((x, i) => {
      const show = v === "explain" || !!picked[x.k];
      const mine = v === "explain" ? x.selected : picked[x.k];
      return <div key={x.k} style={box}>
        <b>{bn(i + 1)}. {x.question}</b>
        {(["a", "b", "c", "d"] as const).map((o) => <button key={o} type="button" disabled={show} onClick={() => answer(x, o)} style={{ display: "block", width: "100%", textAlign: "left", marginTop: 6, padding: "7px 10px", borderRadius: 10, border: "1px solid #f0bfe3", font: "inherit", color: "#24101C", background: show && o === x.correct ? "#dcf5e3" : show && o === mine ? "#fde3e3" : "#fff" }}>{x[o]}{show && o === x.correct ? " ✓ সঠিক" : show && o === mine ? " ✗ আপনার উত্তর" : ""}</button>)}
        {show && <p style={{ margin: "8px 0 0" }}><b>ব্যাখ্যা:</b> {x.explanation || "এই প্রশ্নের ব্যাখ্যা এখনো যোগ হয়নি।"}</p>}
      </div>;
    })}
    {list.length > limit && <button type="button" className="pm-btn" style={{ marginTop: 10 }} onClick={() => setLimit(limit + 20)}>আরও দেখুন</button>}
  </>;
}
