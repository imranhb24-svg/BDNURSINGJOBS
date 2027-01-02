"use client";
import { useEffect, useState } from "react";
import { sbUrl, sbKey } from "../lib/supabase";
import { latin, bnDigits } from "../lib/rolls";

type Exam = { id: number; name: string; stage: string; date: string };
type Cat = { id: number; name: string; icon: string; exams: Exam[] };
type Out = { status: string; exam?: string; stage?: string; roll?: string; name: string };

const ICON: Record<string, string> = {
  gov: "M3 10h18L12 4zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",
  nursing: "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z",
  private: "M3 8h18v12H3zM9 8V5h6v3M3 13h18",
  other: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
};
const date = (d: string) => new Date(d).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });

// রেজাল্ট কার্ড: পর্দায় যা দেখা যায়, ডাউনলোড ও শেয়ারে হুবহু তাই
async function drawCard(o: Out) {
  const font = (w: number, s: number) => `${w} ${s}px SolaimanLipi, sans-serif`;
  await Promise.all([["Regular", "400"], ["Bold", "700"]].map(([n, w]) => new FontFace("SolaimanLipi", `url(/fonts/SolaimanLipi-${n}.woff2)`, { weight: w }).load().then((f) => document.fonts.add(f)))).catch(() => {});
  const logo = new Image();
  logo.src = "/icon-192.png";
  await logo.decode().catch(() => {});
  const c = document.createElement("canvas");
  c.width = 1080; c.height = 1350;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 1080, 1350);
  bg.addColorStop(0, "#5B0036"); bg.addColorStop(1, "#B5127A");
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(45, 45, 990, 1260, 40); g.fill();
  g.strokeStyle = "#E8B84B"; g.lineWidth = 4; g.beginPath(); g.roundRect(70, 70, 940, 1210, 28); g.stroke();
  g.textAlign = "center";
  if (logo.width) g.drawImage(logo, 480, 110, 120, 120);
  let y = 285;
  const text = (s: string, size: number, color: string, bold = false, gap = 18) => {
    g.font = font(bold ? 700 : 400, size); g.fillStyle = color;
    const out: string[] = [""];
    for (const w of s.split(/\s+/)) {
      const next = out[out.length - 1] ? `${out[out.length - 1]} ${w}` : w;
      if (g.measureText(next).width > 860 && out[out.length - 1]) out.push(w); else out[out.length - 1] = next;
    }
    for (const l of out) { g.fillText(l, 540, y, 860); y += size * 1.3; }
    y += gap;
  };
  text("BDNursingJobs", 40, "#8A0053", true, 20);
  text("CONGRATULATIONS!", 66, "#B0006D", true, 8);
  text(`অভিনন্দন, ${o.name}!`, 46, "#2B0A1C", true, 8);
  text(`আপনি ${o.exam} পরীক্ষায় উত্তীর্ণ হয়েছেন।`, 36, "#4A3A44", false, 34);
  const rows = [["পরীক্ষার্থীর নাম", o.name], ["রোল নম্বর", bnDigits(o.roll!)], ["পরীক্ষার নাম", o.exam!], ["পরীক্ষার ধাপ", o.stage || "—"]];
  for (const [k, v] of rows) { text(k, 27, "#8A6A7B", false, 0); text(v, 38, "#2B0A1C", true, 14); }
  // লম্বা নাম হলে ক্যানভাস থেকে লেখা বেরিয়ে না যায়
  g.font = font(400, 28); g.fillStyle = "#8A0053"; g.fillText("bdnursingjobs.com · Built for Your Career.", 540, 1255);
  return c;
}

export default function ResultChecker() {
  const [cats, setCats] = useState<Cat[] | null>(null);
  const [cat, setCat] = useState<Cat | null>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<Out | null>(null);
  const [card, setCard] = useState<{ url: string; blob: Blob } | null>(null);
  const [failed, setFailed] = useState(false);

  function loadList() {
    setFailed(false);
    fetch(`${sbUrl}/rest/v1/rpc/rc_public_list`, { method: "POST", headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" }, body: "{}", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        const list = d as Cat[];
        setCats(list);
        const id = Number(new URLSearchParams(location.search).get("check"));
        for (const c of list) { const e = c.exams.find((x) => x.id === id); if (e) { setCat(c); setExam(e); } }
      })
      .catch(() => setFailed(true));
  }
  useEffect(loadList, []);

  const reset = () => { setOut(null); setCard(null); };

  async function check(e: { preventDefault(): void }) {
    e.preventDefault();
    const n = latin(roll).replace(/[\s-]/g, "");
    if (!exam || busy || !name.trim() || !/^\d{1,20}$/.test(n)) return;
    setBusy(true); reset();
    let o: Out;
    try {
      const r = await fetch("/api/result", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ exam: exam.id, roll: n }) });
      o = { ...(await r.json()), name: name.trim() };
    } catch { o = { status: "failed", name: "" }; }
    setOut(o);
    if (o.status === "qualified") {
      try {
        const cv = await drawCard(o);
        const blob = await new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no()), "image/png"));
        setCard({ url: URL.createObjectURL(blob), blob });
      } catch {}
    }
    setBusy(false);
  }

  const link = () => `${location.origin}/results?check=${exam?.id}`;
  async function share() {
    const file = new File([card!.blob], "bdnursingjobs-result.png", { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: "BDNursingJobs", text: link() });
      else window.open(`https://wa.me/?text=${encodeURIComponent(link())}`, "_blank", "noopener");
    } catch {}
  }

  if (failed) return <div className="rc"><p>পরীক্ষার তালিকা লোড হয়নি। <button type="button" onClick={loadList}>আবার চেষ্টা</button></p></div>;

  return (
    <div className="rc">
      <style>{`.rc{display:grid;gap:8px;margin-bottom:16px}
.rc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media (min-width:760px){.rc-grid{grid-template-columns:repeat(4,1fr)}}
.rc button,.rc a.rc-b,.rc input{font:inherit;color:inherit}
.rc-c,.rc-box{background:#fff;border:1px solid #f0bfe3;border-radius:14px;box-shadow:0 2px 8px #b0006d0d;padding:10px 12px;color:#2b0a1c;text-align:left}
.rc-c{display:flex;align-items:center;gap:8px;cursor:pointer;min-height:64px}
.rc-c i{flex:0 0 36px;height:36px;border-radius:50%;background:#fdeaf6;display:flex;align-items:center;justify-content:center;color:#b0006d}
.rc-c b{display:block;font-size:14px;line-height:1.3}.rc small{display:block;font-size:12.5px;color:#74516a}
.rc-c[aria-pressed="true"]{border-color:#b0006d;background:#fdeaf6}
.rc-box{display:grid;gap:8px}
.rc-e{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #f7dcef;padding-top:8px}
.rc-b,.rc p button{border:1px solid #b0006d;background:#b0006d;color:#fff!important;border-radius:99px;padding:6px 16px;font-weight:700;cursor:pointer;text-decoration:none;white-space:nowrap}
.rc-b.line{background:#fff;color:#b0006d!important}.rc-b:disabled{opacity:.5}
.rc input{border:1px solid #f0bfe3;border-radius:10px;padding:8px 12px;font-size:16px;width:100%;background:#fff}
.rc label{display:grid;gap:3px;font-size:14px;font-weight:700}
.rc-card{width:100%;max-width:420px;height:auto;margin:0 auto;border-radius:14px;display:block}
.rc-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.rc-no{text-align:center}`}</style>

      <div className="rc-grid">
        {(cats || []).map((c) => (
          <button type="button" className="rc-c" key={c.id} aria-pressed={cat?.id === c.id} onClick={() => { setCat(c); setExam(null); reset(); }}>
            <i><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[c.icon] || ICON.other} /></svg></i>
            <span><b>{c.name}</b><small>{bnDigits(c.exams.length)}টি পরীক্ষা</small></span>
          </button>
        ))}
      </div>

      {cat && !exam && (
        <div className="rc-box">
          <b>{cat.name}</b>
          {cat.exams.map((e) => (
            <div className="rc-e" key={e.id}>
              <span><b>{e.name}</b><small>{e.stage}{e.stage ? " · " : ""}প্রকাশ: {date(e.date)}</small></span>
              <button type="button" className="rc-b" onClick={() => { setExam(e); reset(); }}>ফলাফল যাচাই</button>
            </div>
          ))}
          {!cat.exams.length && <small>এই বিভাগে এখনো কোনো ফলাফল প্রকাশ হয়নি।</small>}
        </div>
      )}

      {exam && (
        <form className="rc-box" onSubmit={check}>
          <b>{exam.name}</b>
          <small>{exam.stage}{exam.stage ? " · " : ""}প্রকাশ: {date(exam.date)}</small>
          <label>পরীক্ষার্থীর নাম<input value={name} maxLength={60} required onChange={(e) => { setName(e.target.value); reset(); }} /></label>
          <label>রোল নম্বর<input value={roll} inputMode="numeric" maxLength={24} required onChange={(e) => { setRoll(e.target.value); reset(); }} /></label>
          <div className="rc-row">
            <button type="button" className="rc-b line" onClick={() => { setExam(null); reset(); }}>← তালিকা</button>
            <button type="submit" className="rc-b" disabled={busy}>{busy ? "যাচাই হচ্ছে..." : "ফলাফল দেখুন"}</button>
          </div>
        </form>
      )}

      <div role="status">
        {out?.status === "qualified" && (
          <div className="rc-box">
            {card ? <>
              <img className="rc-card" src={card.url} alt={`Qualified: অভিনন্দন, ${out.name}! রোল ${out.roll}, ${out.exam} পরীক্ষায় উত্তীর্ণ।`} />
              <div className="rc-row">
                <a className="rc-b" href={card.url} download={`result-${out.roll}.png`}>PNG ডাউনলোড</a>
                <button type="button" className="rc-b line" onClick={share}>শেয়ার (Facebook/WhatsApp)</button>
              </div>
            </> : <b>Qualified — অভিনন্দন, {out.name}! আপনি {out.exam} পরীক্ষায় উত্তীর্ণ হয়েছেন। রোল: {out.roll}</b>}
          </div>
        )}
        {out?.status === "not_qualified" && <div className="rc-box rc-no"><b>দুঃখিত!</b><span>প্রদত্ত রোল নম্বরটি প্রকাশিত ফলাফলে পাওয়া যায়নি।</span><small>Not Qualified · রোল: {bnDigits(out.roll!)}</small></div>}
        {out?.status === "failed" && <div className="rc-box rc-no"><b>Verification Failed</b><span>এই মুহূর্তে যাচাই করা যায়নি। পরে আবার চেষ্টা করুন।</span></div>}
        {out?.status === "limited" && <div className="rc-box rc-no"><b>অনেকবার চেষ্টা করা হয়েছে</b><span>১০ মিনিট পর আবার চেষ্টা করুন।</span></div>}
      </div>
    </div>
  );
}
