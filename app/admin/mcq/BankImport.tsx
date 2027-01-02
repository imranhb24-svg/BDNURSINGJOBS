"use client";
// বাল্ক আমদানি: প্রিভিউ, নিজে থেকে টপিক নির্ধারণ, ডুপ্লিকেট সিদ্ধান্ত ও রিভিউ তালিকা
import { useEffect, useState } from "react";
import { TAXONOMY, SUBJECTS, classify, dupIndex, norm, type Old } from "../../lib/qbank";

type Q = { question: string; option_a: string; option_b: string; option_c: string; option_d: string; correct: string; explanation: string | null; subject: string | null; topic: string | null; subtopic: string | null; source: string | null; difficulty: string; marks: number };
type Row = { key: number; q: Q; errs: string[]; notes: string[]; conf: string; dup?: { old: Old; score: number }; act: "keep" | "skip" | "replace"; ok: boolean; sel: boolean; rid?: number };
type Props = { token: string; api: (path: string, token: string, init?: RequestInit) => Promise<any>; parseCSV: (t: string) => string[][]; loadXLSX: () => Promise<any>; onDone: () => void };

const HEAD = ["Question", "Option A", "Option B", "Option C", "Option D", "Correct Answer", "Explanation", "Subject", "Topic", "Subtopic", "Difficulty Level", "Marks", "Source"];
const FIELD = ["question|প্রশ্ন", "optiona|a|ক", "optionb|b|খ", "optionc|c|গ", "optiond|d|ঘ", "correctanswer|correct|answer|সঠিকউত্তর|উত্তর", "explanation|ব্যাখ্যা", "subject|বিষয়", "topic|টপিক", "subtopic|সাবটপিক", "difficultylevel|difficulty|কাঠিন্য", "marks|mark|নম্বর", "source|reference|sourcereference|সূত্র"];
const ANS: Record<string, string> = { a: "A", b: "B", c: "C", d: "D", ক: "A", খ: "B", গ: "C", ঘ: "D", "1": "A", "2": "B", "3": "C", "4": "D", "১": "A", "২": "B", "৩": "C", "৪": "D" };
const DIFF: Record<string, string> = { "": "medium", easy: "easy", medium: "medium", hard: "hard", সহজ: "easy", মাঝারি: "medium", কঠিন: "hard" };
const flat = (s: string) => s.normalize("NFC").toLowerCase().replace(/[\s_\-./]/g, "");
const RETURN = { Prefer: "return=minimal" };

function quality(q: Q) {
  const n: string[] = [], ex = norm(q.explanation || "");
  const ans = norm((q as any)["option_" + q.correct.toLowerCase()] || "");
  if (!ex) n.push("ব্যাখ্যা নেই");
  else if (ex === ans || ex.length < ans.length + 15) n.push("ব্যাখ্যা খুব ছোট");
  if (new Set([q.option_a, q.option_b, q.option_c, q.option_d].map((x) => norm(x) || x)).size < 4) n.push("একই অপশন দুবার");
  return n;
}

export default function BankImport({ token, api, parseCSV, loadXLSX, onDone }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [queue, setQueue] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);
  const [bulk, setBulk] = useState("");

  const set = (key: number, p: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...p } : x)));
  const setQ = (x: Row, p: Partial<Q>) => set(x.key, { q: { ...x.q, ...p }, conf: "high" });

  async function allBank() {
    const out: Old[] = [];
    for (let off = 0; ; off += 1000) {
      const d: Old[] = (await api(`question_bank?select=id,question,option_a,option_b,option_c,option_d,subject,topic&order=id&limit=1000&offset=${off}`, token)) || [];
      out.push(...d);
      if (d.length < 1000) return out;
    }
  }

  async function onFile(f?: File) {
    if (!f) return;
    setBusy(true); setMsg(""); setRows([]); setQueue(false); setPage(0);
    try {
      let data: string[][];
      if (/\.xlsx?$/i.test(f.name)) {
        const X = await loadXLSX(), wb = X.read(await f.arrayBuffer(), { type: "array" });
        data = (X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "", raw: false }) as any[][]).map((r) => r.map((c) => String(c ?? "")));
      } else if (/\.json$/i.test(f.name)) {
        const d = JSON.parse((await f.text()).replace(/^\uFEFF/, ""));
        const keys = Array.from(new Set<string>(d.flatMap((o: any) => Object.keys(o))));
        data = [keys, ...d.map((o: any) => keys.map((k) => String(o[k] ?? "")))];
      } else data = parseCSV(await f.text());
      data = data.filter((r) => r.some((c) => c.trim()));
      if (data.length < 2) throw new Error("ফাইলে কোনো প্রশ্ন নেই।");
      const hdr = data[0].map(flat);
      const col = FIELD.map((names) => hdr.findIndex((h) => names.split("|").map(flat).includes(h)));
      if (col.slice(0, 6).some((c) => c < 0)) throw new Error("Question, Option A–D ও Correct Answer কলাম থাকতে হবে।");
      let idx;
      try { idx = dupIndex(await allBank()); } catch { throw new Error("প্রশ্নব্যাংক পড়া যায়নি। আবার চেষ্টা করুন।"); }
      const out: Row[] = [];
      for (let i = 1; i < data.length; i++) {
        const v = col.map((c) => (c >= 0 ? (data[i][c] ?? "").trim() : ""));
        const [question, a, b, c, d, cor, ex, sub, top, subt, diff, marks, source] = v;
        const correct = ANS[cor.toLowerCase()] || "", difficulty = DIFF[diff.toLowerCase()];
        const mk = marks ? Number(marks.replace(/[০-৯]/g, (x) => String("০১২৩৪৫৬৭৮৯".indexOf(x)))) : 1;
        const errs: string[] = [];
        if (question.length < 3 || !a || !b || !c || !d) errs.push("প্রশ্ন বা অপশন ফাঁকা");
        if (!correct) errs.push("সঠিক উত্তর A–D নয়");
        if (!difficulty) errs.push("Difficulty ভুল");
        if (!(mk > 0 && mk <= 100)) errs.push("Marks ভুল");
        const cls = classify(question, [a, b, c, d], sub, top);
        const q: Q = { question, option_a: a, option_b: b, option_c: c, option_d: d, correct, explanation: ex || null, subject: cls.subject || null, topic: cls.topic || null, subtopic: subt || (top && norm(top) !== norm(cls.topic) ? top : null), source: source || null, difficulty: difficulty || "medium", marks: mk };
        const as: Old = { ...q, id: 0 };
        const dup = errs.length ? undefined : idx.find(as) || undefined;
        if (!errs.length) idx.add(as);
        const notes = errs.length ? [] : quality(q);
        out.push({ key: i + 1, q, errs, notes, conf: cls.confidence, dup, act: dup ? "skip" : "keep", ok: !errs.length && !dup && cls.confidence === "high", sel: false });
      }
      setRows(out);
    } catch (e: any) { setMsg(e?.message || "ফাইল পড়া যায়নি।"); }
    setBusy(false);
  }

  async function openQueue() {
    setBusy(true); setMsg(""); setPage(0);
    try {
      const d: any[] = (await api("question_review?select=*&order=id&limit=200", token)) || [];
      setQueue(true);
      setRows(d.map((r) => ({ key: r.id, rid: r.id, q: r.data, errs: [], notes: quality(r.data), conf: r.confidence, act: "keep", ok: false, sel: false })));
      if (!d.length) setMsg("রিভিউ তালিকা খালি।");
    } catch { setMsg("রিভিউ তালিকা খোলেনি। question_bank_v2.sql চালানো হয়েছে কি?"); }
    setBusy(false);
  }

  const valid = (x: Row) => !x.errs.length && x.act !== "skip";
  const placed = (x: Row) => !!(x.q.subject && x.q.topic && TAXONOMY[x.q.subject]?.some((t) => t.name === x.q.topic));

  // অনুমোদিত সারি ব্যাংকে যায়; নতুন ফাইলের বাকি বৈধ সারি রিভিউতে (শিক্ষার্থীরা দেখে না)
  async function commit() {
    setBusy(true);
    let added = 0, replaced = 0, review = 0, dupSkipped = 0;
    const total = rows.length, failed = rows.filter((r) => r.errs.length).length, dupChosen = rows.filter((r) => !r.errs.length && r.act === "skip").length;
    const done = new Set<number>();
    try {
      for (const x of rows.filter((r) => valid(r) && r.ok && placed(r))) {
        if (x.act === "replace" && x.dup?.old.id) { await api(`question_bank?id=eq.${x.dup.old.id}`, token, { method: "PATCH", body: JSON.stringify(x.q), headers: RETURN }); replaced++; }
        else { const res = await api("question_bank", token, { method: "POST", body: JSON.stringify(x.q), headers: { Prefer: "return=representation" } }); if (res?.length) added++; else dupSkipped++; }
        done.add(x.key);
        if (x.rid) await api(`question_review?id=eq.${x.rid}`, token, { method: "DELETE" });
      }
      if (!queue) {
        const rest = rows.filter((r) => valid(r) && !done.has(r.key));
        for (let i = 0; i < rest.length; i += 200) {
          const part = rest.slice(i, i + 200);
          await api("question_review", token, { method: "POST", body: JSON.stringify(part.map((r) => ({ data: r.q, confidence: r.conf }))), headers: RETURN });
          part.forEach((r) => done.add(r.key)); review += part.length;
        }
      }
      setMsg(`রিপোর্ট: মোট সারি ${total} · আমদানি সফল ${added + replaced} (নতুন ${added}, প্রতিস্থাপন ${replaced}) · ডুপ্লিকেট ${dupChosen + dupSkipped} · ব্যর্থ/ভুল ${failed} · রিভিউতে ${review}।`);
      await api("rpc/qb_log", token, { method: "POST", body: JSON.stringify({ p_action: "IMPORT", p_detail: { total, added, replaced, duplicate: dupChosen + dupSkipped, failed, review } }) }).catch(() => {});
    } catch { setMsg(`মাঝপথে থেমেছে (যোগ ${added}, প্রতিস্থাপন ${replaced}, রিভিউ ${review})। বাকিগুলো নিচে আছে।`); }
    setRows((r) => r.filter((x) => !done.has(x.key)));
    onDone(); setBusy(false);
  }

  async function dropQueued() {
    const ids = rows.filter((r) => r.sel && r.rid).map((r) => r.rid);
    if (!ids.length || !window.confirm("টিক দেওয়া প্রশ্নগুলো রিভিউ তালিকা থেকে মুছবেন?")) return;
    try { await api(`question_review?id=in.(${ids.join(",")})`, token, { method: "DELETE" }); await openQueue(); } catch { setMsg("মুছা যায়নি।"); }
  }

  function assign(v: string) {
    setBulk(v);
    if (!v) return;
    const [subject, topic] = v.split("::");
    setRows((r) => r.map((x) => (x.sel ? { ...x, q: { ...x.q, subject, topic }, conf: "high" } : x)));
  }

  // ভুল থাকা সারি সংশোধন করে আবার যাচাই
  function fix(x: Row) {
    const q: any = { ...x.q };
    for (const [k, l] of [["question", "প্রশ্ন"], ["option_a", "Option A"], ["option_b", "Option B"], ["option_c", "Option C"], ["option_d", "Option D"], ["correct", "সঠিক উত্তর (A-D)"], ["explanation", "ব্যাখ্যা"]]) {
      const v = window.prompt(l, q[k] || "");
      if (v === null) return;
      q[k] = v.trim();
    }
    q.correct = ANS[q.correct.toLowerCase()] || "";
    const errs: string[] = [];
    if (q.question.length < 3 || !q.option_a || !q.option_b || !q.option_c || !q.option_d) errs.push("প্রশ্ন বা অপশন ফাঁকা");
    if (!q.correct) errs.push("সঠিক উত্তর A–D নয়");
    if (!q.difficulty) q.difficulty = "medium";
    if (!(q.marks > 0 && q.marks <= 100)) q.marks = 1;
    setRows((r) => r.map((y) => (y.key === x.key ? { ...y, q, errs, notes: errs.length ? [] : quality(q) } : y)));
  }

  function template() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + HEAD.join(",") + "\r\n"], { type: "text/csv;charset=utf-8" }));
    a.download = "question-bank-template.csv"; a.click();
  }

  useEffect(() => { setBulk(""); }, [rows.length]);
  const count = (f: (x: Row) => boolean) => rows.filter(f).length;
  const ready = count((x) => valid(x) && x.ok && placed(x));

  return (
    <div className="card"><h2>বাল্ক আমদানি (CSV / Excel / JSON)</h2>
      <p className="mut">শুধু টিক দেওয়া “অনুমোদিত” প্রশ্ন শিক্ষার্থীরা দেখবে। অনিশ্চিত প্রশ্ন রিভিউ তালিকায় থাকবে।</p>
      <div className="row" style={{ marginBottom: 10 }}><button className="gb" onClick={template}>CSV টেমপ্লেট</button><button className="gb" disabled={busy} onClick={openQueue}>রিভিউ তালিকা</button></div>
      <input className="inp" style={{ paddingTop: 9 }} type="file" accept=".csv,.xlsx,.xls,.json" disabled={busy} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      {busy && <p className="mut">কাজ চলছে...</p>}
      {msg && <p>{msg}</p>}
      {rows.length > 0 && <>
        <p>মোট {rows.length} · শ্রেণিবদ্ধ {count(placed)} · নিশ্চিত {count((x) => x.conf === "high")} · রিভিউ দরকার {count((x) => !x.errs.length && !x.ok)} · ডুপ্লিকেট {count((x) => !!x.dup)} · ঘর ফাঁকা/অবৈধ {count((x) => x.errs.length > 0)}</p>
        <div className="row">
          <button className="gb" onClick={() => setRows((r) => r.map((x) => ({ ...x, sel: !r.every((y) => y.sel) })))}>সব টিক/বাতিল</button>
          <select className="inp" style={{ maxWidth: 280 }} value={bulk} onChange={(e) => assign(e.target.value)}><option value="">টিক দেওয়াগুলোর টপিক দিন</option>
            {SUBJECTS.map((s) => <optgroup key={s} label={s}>{TAXONOMY[s].map((t) => <option key={t.name} value={`${s}::${t.name}`}>{t.name}</option>)}</optgroup>)}</select>
          <button className="gb" onClick={() => setRows((r) => r.map((x) => (x.sel && valid(x) && placed(x) ? { ...x, ok: true } : x)))}>টিক দেওয়া অনুমোদন</button>
          {queue && <button className="gb r" onClick={dropQueued}>টিক দেওয়া মুছুন</button>}
        </div>
        {rows.slice(page * 25, page * 25 + 25).map((x) => <div key={x.key} className="it">
          {x.errs.length > 0 && <button type="button" className="gb" onClick={() => fix(x)}>ভুল ঠিক করুন</button>}
          <label className="row"><input type="checkbox" checked={x.sel} onChange={(e) => set(x.key, { sel: e.target.checked })} /><b>{x.key}.</b> {x.q.question}</label>
          {x.errs.length ? <span className="bd bad">{x.errs.join(", ")}</span> : <>
            <div className="row"><span className={x.conf === "high" ? "bd on" : "bd warn"}>{x.conf}</span>{x.notes.map((n) => <span key={n} className="bd warn">{n}</span>)}</div>
            {x.dup && <div className="mut">মিল {x.dup.score}%: “{x.dup.old.question}” ({x.dup.old.topic || "টপিক নেই"}{x.dup.old.id ? "" : ", এই ফাইলেই"})<br />
              <select className="inp" value={x.act} onChange={(e) => set(x.key, { act: e.target.value as Row["act"], ok: false })}><option value="skip">Skip (বাদ)</option><option value="keep">Keep (দুটোই রাখুন)</option>{x.dup.old.id > 0 && <option value="replace">Replace (পুরনোটি বদলান)</option>}</select></div>}
            <div className="row">
              <select className="inp" style={{ maxWidth: 180 }} value={x.q.subject || ""} onChange={(e) => setQ(x, { subject: e.target.value || null, topic: null })}><option value="">বিষয়</option>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
              <select className="inp" style={{ maxWidth: 280 }} value={x.q.topic || ""} onChange={(e) => setQ(x, { topic: e.target.value || null })}><option value="">টপিক</option>{(TAXONOMY[x.q.subject || ""] || []).map((t) => <option key={t.name}>{t.name}</option>)}</select>
              <label><input type="checkbox" checked={x.ok} disabled={!valid(x) || !placed(x)} onChange={(e) => set(x.key, { ok: e.target.checked })} /> অনুমোদিত</label>
            </div>
            <details><summary>সম্পাদনা</summary>
              {(["question", "option_a", "option_b", "option_c", "option_d", "correct", "explanation", "subtopic", "source"] as const).map((k) => <label key={k} className="f">{k}<textarea className="inp" style={{ minHeight: 46 }} value={x.q[k] || ""} onChange={(e) => set(x.key, { q: { ...x.q, [k]: k === "correct" ? ANS[e.target.value.trim().toLowerCase()] || x.q.correct : e.target.value }, ok: false })} /></label>)}
            </details>
          </>}
        </div>)}
        <div className="row" style={{ marginTop: 8 }}>
          <button className="gb" disabled={!page} onClick={() => setPage(page - 1)}>আগের</button><span>{page + 1}/{Math.ceil(rows.length / 25)}</span><button className="gb" disabled={(page + 1) * 25 >= rows.length} onClick={() => setPage(page + 1)}>পরের</button>
          <button className="pb" disabled={busy || (queue ? !ready : !count(valid))} onClick={commit}>{queue ? `অনুমোদিত ${ready}টি প্রকাশ` : `আমদানি (প্রকাশ ${ready}, রিভিউ ${count(valid) - ready})`}</button>
        </div>
      </>}
    </div>
  );
}
