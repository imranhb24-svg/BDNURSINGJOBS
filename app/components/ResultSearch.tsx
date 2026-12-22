"use client";
import { useState } from "react";

export type PdfResult = { id: number | string; title: string; url: string };
type Hit = { page: number; line: string };
const V = "3.11.174";
const CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${V}`;
const latin = (s: string) => s.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c)));

function loadPdfJs(): Promise<any> {
  const w = window as any;
  if (w.pdfjsLib) return Promise.resolve(w.pdfjsLib);
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = `${CDN}/pdf.min.js`;
    s.onload = () => { w.pdfjsLib.GlobalWorkerOptions.workerSrc = `${CDN}/pdf.worker.min.js`; ok(w.pdfjsLib); };
    s.onerror = () => { s.remove(); fail(new Error("load")); };
    document.head.appendChild(s);
  });
}

async function findRoll(url: string, roll: string): Promise<{ hit: Hit | null; hasText: boolean }> {
  const lib = await loadPdfJs();
  const task = lib.getDocument({ url, isEvalSupported: false });
  try {
    const pdf = await task.promise;
    let hasText = false;
    for (let p = 1; p <= pdf.numPages; p++) {
      const items = (await (await pdf.getPage(p)).getTextContent()).items as any[];
      // একই উচ্চতার লেখাগুলো মিলিয়ে এক সারি
      const rows = new Map<number, { x: number; s: string }[]>();
      for (const it of items) {
        if (!it.str?.trim()) continue;
        hasText = true;
        const y = Math.round(it.transform[5] / 3);
        if (!rows.has(y)) rows.set(y, []);
        rows.get(y)!.push({ x: it.transform[4], s: it.str });
      }
      for (const r of rows.values()) {
        const line = r.sort((a, b) => a.x - b.x).map((c) => c.s.trim()).join(" ");
        const nums: string[] = latin(line).match(/\d+/g) || [];
        if (!nums.includes(roll)) continue;
        // এক সারিতে অনেকের রোল থাকলে পুরো সারি দেখানো হয় না
        const many = nums.filter((n) => n.length === roll.length).length > 1;
        return { hit: { page: p, line: many ? "" : line }, hasText };
      }
    }
    return { hit: null, hasText };
  } finally {
    task.destroy();
  }
}

export default function ResultSearch({ results }: { results: PdfResult[] }) {
  const [sel, setSel] = useState(String(results[0]?.id ?? ""));
  const [roll, setRoll] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ r: PdfResult; roll: string; hit: Hit | null; msg?: string } | null>(null);

  async function search() {
    const r = results.find((x) => String(x.id) === sel);
    const n = latin(roll).replace(/\D/g, "");
    if (!r || !n || busy) return;
    setBusy(true); setOut(null);
    try {
      const { hit, hasText } = await findRoll(r.url, n);
      setOut({ r, roll: n, hit, msg: hasText ? undefined : "এই PDF-টি স্ক্যান করা ছবি, তাই রোল খোঁজা যাচ্ছে না। PDF খুলে দেখুন।" });
    } catch {
      setOut({ r, roll: n, hit: null, msg: "PDF পড়া যায়নি। PDF খুলে দেখুন বা আবার চেষ্টা করুন।" });
    }
    setBusy(false);
  }

  if (!results.length) return null;
  return (
    <div className="rs">
      <b>রোল দিয়ে ফলাফল খুঁজুন</b>
      {results.length > 1 && (
        <select value={sel} onChange={(e) => { setSel(e.target.value); setOut(null); }} aria-label="ফলাফল বেছে নিন">
          {results.map((r) => <option key={r.id} value={String(r.id)}>{r.title}</option>)}
        </select>
      )}
      <div className="rs-row">
        <input inputMode="numeric" value={roll} placeholder="আপনার রোল নম্বর" aria-label="রোল নম্বর" onChange={(e) => { setRoll(e.target.value); setOut(null); }} onKeyDown={(e) => e.key === "Enter" && search()} />
        <button type="button" onClick={search} disabled={busy}>{busy ? "খোঁজা হচ্ছে..." : "খুঁজুন"}</button>
      </div>
      {out && (
        <div className={out.hit ? "rs-card ok" : "rs-card"} role="status">
          <span className="rs-t">{out.r.title}</span>
          <span className="rs-roll">রোল: {out.roll}</span>
          <strong>{out.hit ? "✓ তালিকায় রোলটি পাওয়া গেছে" : out.msg || "এই PDF-এ রোলটি পাওয়া যায়নি"}</strong>
          {out.hit?.line && <span>{out.hit.line}</span>}
          {out.hit && <span>পৃষ্ঠা: {out.hit.page}</span>}
          <a href={out.hit ? `${out.r.url}#page=${out.hit.page}` : out.r.url} target="_blank" rel="noopener noreferrer">মূল PDF দেখুন</a>
        </div>
      )}
    </div>
  );
}
