"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { rpc, bn, fmtDT } from "../../lib/mcq";

type Q = { id: number; question: string; option_a: string; option_b: string; option_c: string; option_d: string; correct: string; explanation: string | null; subject: string | null; topic: string | null; status: string; difficulty?: string; marks?: number; created_at?: string };
type Sub = { name: string; grp: string; sort: number; n: number; topics: { name: string; n: number }[] };
type Stats = { total: number; review: number; incorrect: number; noexpl: number; recent: number; deleted: number; subjects: Sub[] };
type Hist = { id: number; question_id: number; action: string; old_row: Record<string, unknown> | null; new_row: Record<string, unknown> | null; actor: string | null; changed_at: string };
type Props = { token: string; pick: number[]; setPick: (f: number[] | ((p: number[]) => number[])) => void; onFilter: (subject: string, topic: string) => void; loadXLSX: () => Promise<any>; refresh: number };

const ST: Record<string, string> = { active: "Active", review: "Needs Review", incorrect: "Needs Correction" };
const EMPTY = { q: "", subject: "", topic: "", status: "", quality: "", correct: "", sort: "new" };
const COLS = ["question", "option_a", "option_b", "option_c", "option_d", "correct", "explanation", "subject", "topic"] as const;
const LABEL = ["Question", "Option A", "Option B", "Option C", "Option D", "Correct Answer", "Explanation", "Subject", "Topic"];
const opts = <>{Object.entries(ST).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</>;
const ERR: Record<string, string> = { has_questions: "এখানে প্রশ্ন আছে, তাই মোছা যাবে না। আগে প্রশ্ন সরান।", invalid: "তথ্য ঠিক নয়।", forbidden: "অনুমতি নেই।", duplicate: "একই নাম আগে থেকে আছে।" };

export default function QBank({ token, pick, setPick, onFilter, loadXLSX, refresh }: Props) {
  const [view, setView] = useState<"list" | "dups" | "manage" | "history" | "trash">("list");
  const [f, setF] = useState(EMPTY);
  const [size, setSize] = useState(50);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<{ total: number; rows: Q[] }>({ total: 0, rows: [] });
  const [stats, setStats] = useState<Stats | null>(null);
  const [edit, setEdit] = useState<Partial<Q> | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [to, setTo] = useState({ subject: "", topic: "" });
  const [dups, setDups] = useState<Q[][]>([]);
  const [mode, setMode] = useState("normal");
  const [hist, setHist] = useState<Hist[]>([]);
  const [hpage, setHpage] = useState(0);
  const [hq, setHq] = useState<number | null>(null);
  const [jump, setJump] = useState("");
  const seq = useRef(0);
  const lock = useRef(false);

  const call = useCallback(<T,>(fn: string, args: Record<string, unknown>) => rpc<T>(fn, args, token), [token]);
  const fail = (e: unknown) => { const m = (e as Error)?.message || ""; setMsg("❌ " + (ERR[m] || (m.includes("duplicate key") ? ERR.duplicate : `ব্যর্থ: ${m.slice(0, 140)}। question_bank_admin.sql চালানো হয়েছে কি?`))); };

  const load = useCallback(async () => {
    const n = ++seq.current;
    setBusy(true);
    try {
      if (view === "list") { const d = await call<{ total: number; rows: Q[] }>("qb_search", { f, p_limit: size, p_offset: page * size }); if (n === seq.current) setData(d); }
      if (view === "history" || view === "trash") { const h = await call<Hist[]>("qb_history", { p_question: view === "history" ? hq : null, p_deleted: view === "trash", p_offset: hpage * 50 }); if (n === seq.current) setHist(h); }
    } catch (e) { fail(e); }
    if (n === seq.current) setBusy(false);
  }, [call, view, f, size, page, hpage, hq]);
  const loadStats = useCallback(() => call<Stats>("qb_stats", {}).then(setStats).catch(fail), [call]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load, refresh]);
  useEffect(() => { loadStats(); }, [loadStats, refresh]);
  useEffect(() => { onFilter(f.subject, f.topic); }, [f.subject, f.topic]);

  const set = (k: keyof typeof EMPTY, v: string) => { setF((p) => ({ ...p, [k]: v, ...(k === "subject" ? { topic: "" } : {}) })); setPage(0); };
  async function run(fn: () => Promise<unknown>, ok: string) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setMsg("");
    try { await fn(); setMsg("✅ " + ok); await load(); await loadStats(); } catch (e) { fail(e); }
    lock.current = false; setBusy(false);
  }
  const usageText = async (ids: number[]) => {
    const u = await call<{ exams: number; active: number; attempts: number }>("qb_usage", { p_ids: ids });
    return u.exams ? `\n\n⚠️ ${bn(u.exams)}টি পরীক্ষায় ব্যবহৃত (চালু ${bn(u.active)}টি, অংশগ্রহণ ${bn(u.attempts)})। পুরোনো পরীক্ষা ও ফলাফল বদলাবে না।` : "";
  };

  const bulk = (action: string, v: object, label: string) => run(async () => {
    if (action === "delete" && !confirm(`${bn(pick.length)}টি প্রশ্ন মুছবেন? "মুছে ফেলা" থেকে ফেরানো যাবে।${await usageText(pick)}`)) throw new Error("বাতিল");
    if (action !== "delete" && !confirm(`${bn(pick.length)}টি প্রশ্নে "${label}" করবেন?`)) throw new Error("বাতিল");
    await call("qb_bulk", { p_ids: pick, p_action: action, v });
    setPick([]);
  }, `${label} সম্পন্ন`);

  const remove = (ids: number[]) => run(async () => {
    if (!confirm(`#${ids.join(", #")} মুছবেন?${await usageText(ids)}`)) throw new Error("বাতিল");
    await call("qb_bulk", { p_ids: ids, p_action: "delete" });
    setPick((p) => p.filter((i) => !ids.includes(i)));
    setDups((d) => d.map((g) => g.filter((q) => !ids.includes(q.id))).filter((g) => g.length > 1));
  }, "মুছা হয়েছে");

  const save = () => run(async () => {
    if (edit!.id) { const u = await usageText([edit!.id]); if (u && !confirm("পরিবর্তন সেভ করবেন?" + u)) throw new Error("বাতিল"); }
    await call("qb_save", { p_id: edit!.id ?? null, d: edit });
    setEdit(null);
  }, "সেভ হয়েছে");

  async function exportRows(kind: "csv" | "xlsx", ids?: number[]) {
    setBusy(true); setMsg("এক্সপোর্ট তৈরি হচ্ছে...");
    try {
      let rows: Q[] = [];
      const want = ids && new Set(ids);
      for (let off = 0; ; off += 1000) {
        const d = await call<{ total: number; rows: Q[] }>("qb_search", { f: ids ? { sort: "id_asc" } : f, p_limit: 1000, p_offset: off });
        rows = rows.concat(want ? d.rows.filter((r) => want.has(r.id)) : d.rows);
        if (off + 1000 >= d.total) break;
      }
      const table = [LABEL, ...rows.map((r) => COLS.map((c) => String(r[c] ?? "")))];
      if (kind === "xlsx") {
        const X = await loadXLSX(), wb = X.utils.book_new();
        X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(table), "MCQ"); X.writeFile(wb, "question-bank.xlsx");
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["\uFEFF" + table.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
        a.download = "question-bank.csv"; a.click();
      }
      await call("qb_log", { p_action: "EXPORT", p_detail: { count: rows.length, kind } });
      setMsg(`✅ ${bn(rows.length)}টি প্রশ্ন এক্সপোর্ট হয়েছে`);
    } catch (e) { fail(e); }
    setBusy(false);
  }

  const usage = (id: number) => call<{ exams: number; active: number; attempts: number; names: string[] }>("qb_usage", { p_ids: [id] })
    .then((u) => alert(`পরীক্ষা: ${bn(u.exams)} (চালু ${bn(u.active)})\nআগের অংশগ্রহণ: ${bn(u.attempts)}\n${u.names.join("\n")}`)).catch(fail);
  const move = (id: number, step: number, pos: number | null = null) => run(async () => { await call("qb_position", { p_id: id, p_pos: pos, p_step: step }); setF((p) => ({ ...p, sort: "order" })); }, "ক্রম বদলেছে");
  const tax = (action: string, subject: string, topic = "", v = "", grp = "") => run(() => call("qb_taxonomy", { p_action: action, p_subject: subject, p_topic: topic, v, p_grp: grp }), "সম্পন্ন");
  const ask = (label: string, now = "") => prompt(label, now)?.trim() || "";

  const subs = stats?.subjects || [];
  const topicsOf = (s: string) => subs.find((x) => x.name === s)?.topics || [];
  const subjectSelect = (value: string, onChange: (v: string) => void, first: string) => (
    <select className="inp" aria-label={first} value={value} onChange={(e) => onChange(e.target.value)}><option value="">{first}</option>{subs.map((s) => <option key={s.name}>{s.name}</option>)}</select>);
  const topicSelect = (s: string, value: string, onChange: (v: string) => void, first: string) => (
    <select className="inp" aria-label={first} value={value} onChange={(e) => onChange(e.target.value)}><option value="">{first}</option>{topicsOf(s).map((t) => <option key={t.name}>{t.name}</option>)}</select>);
  const pages = Math.max(1, Math.ceil(data.total / size));

  const editor = edit && (
    <div className="card qb-edit"><b>{edit.id ? `#${edit.id} সম্পাদনা` : "নতুন প্রশ্ন"}</b>
      {(["question", "option_a", "option_b", "option_c", "option_d", "explanation"] as const).map((k, i) => (
        <label key={k} className="f"><span>{["প্রশ্ন *", "অপশন A *", "অপশন B *", "অপশন C *", "অপশন D *", "ব্যাখ্যা"][i]}</span>
          <textarea className="inp" rows={k === "question" || k === "explanation" ? 3 : 1} value={edit[k] || ""} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></label>))}
      <select className="inp" aria-label="সঠিক উত্তর" value={edit.correct} onChange={(e) => setEdit({ ...edit, correct: e.target.value })}>{["A", "B", "C", "D"].map((k) => <option key={k} value={k}>সঠিক উত্তর: {k}</option>)}</select>
      {subjectSelect(edit.subject || "", (v) => setEdit({ ...edit, subject: v, topic: "" }), "বিষয়")}
      {topicSelect(edit.subject || "", edit.topic || "", (v) => setEdit({ ...edit, topic: v }), "টপিক")}
      <select className="inp" aria-label="অবস্থা" value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>{opts}</select>
      <div className="row"><button type="button" className="pb" disabled={busy} onClick={save}>সংরক্ষণ</button><button type="button" className="gb" onClick={() => setEdit(null)}>বাতিল</button></div>
    </div>);

  const card = (x: Q, compare = false) => (
    <div key={x.id} className="it qb-it">
      <div className="qb-h">
        {!compare && <input type="checkbox" aria-label={`#${x.id} নির্বাচন`} checked={pick.includes(x.id)} onChange={() => setPick((p) => (p.includes(x.id) ? p.filter((i) => i !== x.id) : [...p, x.id]))} />}
        <div><b>{x.question}</b>
          <div className="mut">#{x.id} · উত্তর {x.correct} · {x.subject || "বিষয় নেই"} › {x.topic || "টপিক নেই"}{x.status !== "active" && <em> · {ST[x.status]}</em>}{!x.explanation && <em> · ব্যাখ্যা নেই</em>}</div>
          {compare && <div className="qb-cmp">{(["a", "b", "c", "d"] as const).map((k) => <div key={k} className={x.correct.toLowerCase() === k ? "ok" : ""}>{k.toUpperCase()}. {x[`option_${k}`]}</div>)}<div className="mut">ব্যাখ্যা: {x.explanation || "—"}</div></div>}
        </div>
      </div>
      {edit?.id === x.id ? editor : <div className="qb-act">
        <button type="button" onClick={() => setEdit({ ...x })}>সম্পাদনা</button>
        <button type="button" onClick={() => remove([x.id])}>মুছুন</button>
        {compare
          ? <button type="button" onClick={() => remove(dups.find((g) => g.some((q) => q.id === x.id))!.filter((q) => q.id !== x.id).map((q) => q.id))}>শুধু এটি রাখুন</button>
          : <>
            <select aria-label="অবস্থা বদল" value={x.status} onChange={(e) => run(() => call("qb_bulk", { p_ids: [x.id], p_action: "status", v: { status: e.target.value } }), "অবস্থা বদলেছে")}>{opts}</select>
            <button type="button" onClick={() => setEdit({ ...x, id: undefined })}>কপি</button>
            <button type="button" aria-label="উপরে" onClick={() => move(x.id, -1)}>↑</button>
            <button type="button" aria-label="নিচে" onClick={() => move(x.id, 1)}>↓</button>
            <button type="button" onClick={() => { const n = Number(ask("টপিকের ভেতরে কত নম্বরে রাখবেন?")); if (n > 0) move(x.id, 0, n); }}>অবস্থান</button>
            <button type="button" onClick={() => usage(x.id)}>ব্যবহার</button>
            <button type="button" onClick={() => { setHq(x.id); setHpage(0); setView("history"); }}>ইতিহাস</button>
          </>}
      </div>}
    </div>);

  const pager = (
    <div className="row qb-pager">
      <button type="button" className="gb" disabled={!page} onClick={() => setPage(page - 1)}>আগের</button>
      <span>পৃষ্ঠা <input aria-label="পৃষ্ঠা নম্বর" inputMode="numeric" key={page} defaultValue={page + 1} onKeyDown={(e) => { if (e.key === "Enter") setPage(Math.max(0, Math.min(pages, Number(e.currentTarget.value) || 1) - 1)); }} /> / {bn(pages)}</span>
      <button type="button" className="gb" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>পরের</button>
    </div>);

  return (
    <div className="card qb">
      <style>{`.qb{display:grid;gap:8px;min-width:0}.qb .inp{min-width:0;width:100%}.qb-2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.qb-stats{display:flex;flex-wrap:wrap;gap:6px}.qb button,.qb-act select{font:inherit;cursor:pointer}
.qb-stats button,.qb-act button,.qb-act select{border:1px solid #e0ccd8;background:#fff;color:#8a0053;border-radius:9px;padding:4px 10px;font-size:13px}
.qb-it{display:grid;gap:6px;overflow-wrap:anywhere}.qb-h{display:flex;gap:10px;align-items:flex-start}.qb-h input{width:22px;height:22px;flex:0 0 22px}.qb-h em{color:#b3261e;font-style:normal}
.qb-act{display:flex;flex-wrap:wrap;gap:5px}.qb-cmp .ok{font-weight:700;color:#0a7a3d}
.qb-bulk{position:sticky;top:56px;z-index:20;background:#fdeaf6;border:1px solid #b0006d;border-radius:12px;padding:8px;display:grid;gap:6px;max-height:60vh;overflow:auto}
.qb-edit{display:grid;gap:6px;margin:0}.qb-pager{justify-content:center;align-items:center}.qb-pager input{width:60px;text-align:center;font:inherit}
.qb pre{white-space:pre-wrap;font:inherit;font-size:13px;margin:4px 0}`}</style>
      <h2 style={{ margin: 0 }}>প্রশ্নব্যাংক {stats && `(মোট ${bn(stats.total)})`}</h2>

      {stats && <div className="qb-stats">
        {([["ব্যাখ্যা আছে", stats.total - stats.noexpl, "expl", ""], ["ব্যাখ্যা নেই", stats.noexpl, "noexpl", ""], ["রিভিউ দরকার", stats.review, "", "review"], ["সংশোধন দরকার", stats.incorrect, "", "incorrect"], ["৭ দিনে নতুন", stats.recent, "recent", ""]] as const).map(([l, n, quality, status]) =>
          <button type="button" key={l} onClick={() => { setF({ ...EMPTY, quality, status }); setPage(0); setView("list"); }}>{l}: {bn(n)}</button>)}
        <button type="button" onClick={() => { setView("trash"); setHpage(0); }}>মুছে ফেলা: {bn(stats.deleted)}</button>
      </div>}

      <div className="row">
        {([["list", "প্রশ্ন"], ["dups", "ডুপ্লিকেট"], ["manage", "বিষয় ও টপিক"], ["history", "ইতিহাস"], ["trash", "মুছে ফেলা"]] as const).map(([k, l]) =>
          <button type="button" key={k} className={view === k ? "gb on" : "gb"} onClick={() => { setView(k); setHq(null); setHpage(0); setHist([]); setEdit(null); }}>{l}</button>)}
        <button type="button" className="pb" onClick={() => { setEdit({ correct: "A", status: "active", subject: f.subject, topic: f.topic }); setView("list"); }}>+ প্রশ্ন</button>
      </div>
      {msg && <div role="status" onClick={() => setMsg("")}>{msg.includes("বাতিল") ? "বাতিল করা হয়েছে" : msg}</div>}
      {busy && <div className="mut">লোড হচ্ছে...</div>}
      {edit && !edit.id && editor}

      {view === "list" && <>
        <input className="inp" placeholder="প্রশ্ন, অপশন, ব্যাখ্যা, বিষয়, টপিক বা #ID" aria-label="সার্চ" value={f.q} onChange={(e) => set("q", e.target.value)} />
        <div className="qb-2">
          {subjectSelect(f.subject, (v) => set("subject", v), "সব বিষয়")}
          {topicSelect(f.subject, f.topic, (v) => set("topic", v), "সব টপিক")}
          <select className="inp" aria-label="অবস্থা" value={f.status} onChange={(e) => set("status", e.target.value)}><option value="">সব অবস্থা</option><option value="inactive">Inactive (সব)</option>{opts}</select>
          <select className="inp" aria-label="মান" value={f.quality} onChange={(e) => set("quality", e.target.value)}>
            <option value="">সব প্রশ্ন</option><option value="expl">ব্যাখ্যা আছে</option><option value="noexpl">ব্যাখ্যা নেই</option><option value="recent">সম্প্রতি যোগ</option><option value="options">অপশন অসম্পূর্ণ</option><option value="answer">সঠিক উত্তর নেই</option><option value="nosubject">বিষয় নেই</option><option value="notopic">টপিক নেই</option></select>
          <select className="inp" aria-label="সঠিক উত্তর" value={f.correct} onChange={(e) => set("correct", e.target.value)}><option value="">সব উত্তর</option>{["A", "B", "C", "D"].map((k) => <option key={k} value={k}>উত্তর {k}</option>)}</select>
          <select className="inp" aria-label="সাজানো" value={f.sort} onChange={(e) => set("sort", e.target.value)}><option value="new">নতুন আগে</option><option value="old">পুরোনো আগে</option><option value="id_asc">ID ছোট→বড়</option><option value="id_desc">ID বড়→ছোট</option><option value="order">নিজের ক্রম</option></select>
          <select className="inp" aria-label="প্রতি পৃষ্ঠায়" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>{[50, 100, 200].map((n) => <option key={n} value={n}>{bn(n)}টি করে</option>)}</select>
          <input className="inp" inputMode="numeric" placeholder="ID-তে যান ↵" value={jump} onChange={(e) => setJump(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && Number(jump)) { setF({ ...EMPTY, q: `#${Number(jump)}` }); setPage(0); } }} />
        </div>
        <div className="row">
          <button type="button" className="gb" onClick={() => { setF(EMPTY); setPage(0); }}>ফিল্টার মুছুন</button>
          <button type="button" className="gb" onClick={() => setPick((p) => [...new Set([...p, ...data.rows.map((r) => r.id)])])}>এই পৃষ্ঠা টিক</button>
          <button type="button" className="gb" onClick={() => call<number[]>("qb_ids", { f }).then(setPick).catch(fail)}>ফলাফলের সব ({bn(data.total)}) টিক</button>
          <button type="button" className="gb" disabled={busy} onClick={() => exportRows("csv")}>CSV</button>
          <button type="button" className="gb" disabled={busy} onClick={() => exportRows("xlsx")}>Excel</button>
        </div>

        {!!pick.length && <div className="qb-bulk">
          <b>{bn(pick.length)}টি নির্বাচিত</b>
          <div className="qb-2">
            {subjectSelect(to.subject, (v) => setTo({ subject: v, topic: "" }), "নতুন বিষয়")}
            {topicSelect(to.subject, to.topic, (v) => setTo({ ...to, topic: v }), "নতুন টপিক")}
          </div>
          <div className="qb-act">
            <button type="button" disabled={busy || !to.subject} onClick={() => bulk("move", to, "বিষয়/টপিক বদল")}>সরান</button>
            <select aria-label="অবস্থা বদল" value="" onChange={(e) => e.target.value && bulk("status", { status: e.target.value }, ST[e.target.value])}><option value="">অবস্থা বদল</option>{opts}</select>
            <button type="button" disabled={busy} onClick={() => bulk("top", {}, "শুরুতে আনা")}>শুরুতে</button>
            <button type="button" disabled={busy} onClick={() => bulk("bottom", {}, "শেষে পাঠানো")}>শেষে</button>
            <button type="button" disabled={busy} onClick={() => exportRows("xlsx", pick)}>Excel</button>
            <button type="button" disabled={busy} onClick={() => exportRows("csv", pick)}>CSV</button>
            <button type="button" disabled={busy} onClick={() => bulk("delete", {}, "মুছা")}>মুছুন</button>
            <button type="button" onClick={() => setPick([])}>টিক তুলুন</button>
          </div>
        </div>}

        {data.rows.map((x) => card(x))}
        {!busy && !data.rows.length && <p className="mut">কোনো প্রশ্ন পাওয়া যায়নি।</p>}
        {pager}
      </>}

      {view === "dups" && <>
        <div className="qb-2">
          <select className="inp" aria-label="ডুপ্লিকেটের ধরন" value={mode} onChange={(e) => setMode(e.target.value)}><option value="exact">হুবহু একই</option><option value="normal">বানান-বিন্যাস (যতিচিহ্ন/ফাঁকা)</option><option value="similar">কাছাকাছি লেখা</option></select>
          {subjectSelect(f.subject, (v) => set("subject", v), "সব বিষয়")}
        </div>
        <button type="button" className="pb" disabled={busy} onClick={() => run(async () => setDups(await call<Q[][]>("qb_duplicates", { p_mode: mode, p_subject: f.subject })), "খোঁজা শেষ")}>খুঁজুন</button>
        <p className="mut">{bn(dups.length)}টি দল (একবারে সর্বোচ্চ ৫০)। নিজে থেকে কিছু মোছা হয় না।</p>
        {dups.map((g, i) => <div key={i} className="card" style={{ margin: 0 }}>{g.map((x) => card(x, true))}</div>)}
      </>}

      {view === "manage" && <>
        <div className="qb-act"><button type="button" onClick={() => { const n = ask("নতুন বিষয়ের নাম"); if (n) tax("add", n, "", "", ask("বিভাগ: বাংলা / ইংরেজি / সাধারণ জ্ঞান / নার্সিং টেকনিক্যাল", "নার্সিং টেকনিক্যাল")); }}>+ নতুন বিষয়</button></div>
        <p className="mut">সতর্কতা: MCQ পাতার নির্ধারিত বিষয়/টপিকের নাম বদলালে বা সরালে সেখানে সেগুলো আর আগের জায়গায় দেখাবে না।</p>
        {subs.map((s) => <details key={s.name} className="it">
          <summary>{s.name} · {bn(s.n)} প্রশ্ন · {bn(s.topics.length)} টপিক</summary>
          <div className="qb-act">
            <button type="button" onClick={() => { const n = ask("নতুন নাম", s.name); if (n && n !== s.name && confirm("নাম বদলাবেন?")) tax("rename", s.name, "", n); }}>নাম বদল</button>
            <button type="button" onClick={() => { const n = ask("ক্রম (ছোট আগে)", String(s.sort)); if (/^\d+$/.test(n)) tax("sort", s.name, "", n); }}>ক্রম</button>
            <button type="button" onClick={() => { const n = ask("নতুন টপিক"); if (n) tax("add", s.name, n); }}>+ টপিক</button>
            <select aria-label="সব প্রশ্ন সরান" value="" onChange={(e) => { const v = e.target.value; if (v && confirm(`${s.name}-এর ${bn(s.n)}টি প্রশ্ন "${v}"-এ সরাবেন?`)) tax("move_all", s.name, "", v); }}><option value="">সব প্রশ্ন সরান…</option>{subs.filter((x) => x.name !== s.name).map((x) => <option key={x.name}>{x.name}</option>)}</select>
            <button type="button" onClick={() => confirm(`"${s.name}" মুছবেন?`) && tax("delete", s.name)}>মুছুন</button>
          </div>
          {s.topics.map((t, i) => <div key={t.name} className="qb-it" style={{ borderTop: "1px solid #f1e6ed", paddingTop: 6, marginTop: 6 }}>
            <span>{t.name} · {bn(t.n)}</span>
            <div className="qb-act">
              <button type="button" onClick={() => { const n = ask("নতুন নাম", t.name); if (n && n !== t.name) tax("rename", s.name, t.name, n); }}>নাম</button>
              <button type="button" onClick={() => { const n = ask("ক্রম (ছোট আগে)", String(i + 1)); if (/^\d+$/.test(n)) tax("sort", s.name, t.name, n); }}>ক্রম</button>
              <select aria-label="টপিক সরান" value="" onChange={(e) => { const v = e.target.value; if (v && confirm(`"${t.name}" টপিক "${v}"-এ সরাবেন?`)) tax("move_topic", s.name, t.name, v); }}><option value="">বিষয় বদল…</option>{subs.filter((x) => x.name !== s.name).map((x) => <option key={x.name}>{x.name}</option>)}</select>
              <button type="button" onClick={() => { setF({ ...EMPTY, subject: s.name, topic: t.name }); setPage(0); setView("list"); }}>প্রশ্ন দেখুন</button>
              <button type="button" onClick={() => confirm(`"${t.name}" মুছবেন?`) && tax("delete", s.name, t.name)}>মুছুন</button>
            </div>
          </div>)}
        </details>)}
      </>}

      {(view === "history" || view === "trash") && <>
        {hq && <b>#{hq}-এর ইতিহাস</b>}
        {view === "trash" && !!hist.length && <div className="qb-act">
          <button type="button" onClick={() => run(() => call("qb_restore", { p_history: hist.map((h) => h.id) }), "ফেরানো হয়েছে")}>এই পৃষ্ঠার সব ফেরান</button>
        </div>}
        {hist.map((h) => {
          const o = h.old_row, n = h.new_row;
          const diff = o && n ? [...COLS, "status"].filter((k) => o[k] !== n[k]).map((k) => `${k}: ${o[k] ?? "—"} → ${n[k] ?? "—"}`).join("\n") : o ? String(o.question) : n?.question ? String(n.question) : JSON.stringify(n);
          return <div key={h.id} className="it qb-it">
            <div className="mut">{h.action}{h.question_id ? ` · #${h.question_id}` : ""} · {fmtDT(h.changed_at)} · {h.actor || "—"}</div>
            <pre>{diff || "ক্রম/অন্যান্য পরিবর্তন"}</pre>
            {view === "trash" && <div className="qb-act">
              <button type="button" onClick={() => run(() => call("qb_restore", { p_history: [h.id] }), "ফেরানো হয়েছে")}>ফিরিয়ে আনুন</button>
              <button type="button" onClick={() => confirm("স্থায়ীভাবে মুছবেন? আর ফেরানো যাবে না। পুরোনো পরীক্ষার কপি অক্ষত থাকবে।") && run(() => call("qb_restore", { p_history: [h.id], p_purge: true }), "স্থায়ীভাবে মুছা হয়েছে")}>স্থায়ীভাবে মুছুন</button>
            </div>}
          </div>;
        })}
        {!busy && !hist.length && <p className="mut">কিছু নেই।</p>}
        <div className="row qb-pager"><button type="button" className="gb" disabled={!hpage} onClick={() => setHpage(hpage - 1)}>আগের</button><button type="button" className="gb" disabled={hist.length < 50} onClick={() => setHpage(hpage + 1)}>পরের</button></div>
      </>}
    </div>
  );
}
