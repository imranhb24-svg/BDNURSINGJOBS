"use client";
import { useCallback, useEffect, useState } from "react";
import { sbUrl, sbKey } from "../../lib/supabase";
import { pickRolls, latin, bnDigits } from "../../lib/rolls";
import { readPdf } from "./pdfRolls";

type Cat = { id: number; name: string; icon: string; sort: number; is_active: boolean };
type Exam = { id: number; category_id: number; name: string; stage: string; published_on: string; status: string; pdf_path: string | null; proc_status: string; proc_note: string; roll_count: number };
const PROC: Record<string, string> = { none: "PDF দেওয়া হয়নি", processing: "প্রসেসিং অসম্পূর্ণ", done: "✅ সফল", failed: "❌ ব্যর্থ" };
const STAT: Record<string, string> = { draft: "Draft", published: "Published", archived: "Archived" };
const ICONS = [["gov", "সরকারি"], ["nursing", "নার্সিং"], ["private", "বেসরকারি"], ["other", "অন্যান্য"]];
const blank = { id: 0, category_id: 0, name: "", stage: "", published_on: "" };

export default function RcAdmin() {
  const [cats, setCats] = useState<Cat[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [form, setForm] = useState(blank);
  const [len, setLen] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState<Record<number, string>>({});
  const [found, setFound] = useState<Record<number, string>>({});

  const api = useCallback(async (path: string, method = "GET", body?: unknown, type = "application/json") => {
    let token = "";
    try { token = localStorage.getItem("bnj_token") || ""; } catch {}
    const r = await fetch(`${sbUrl}${path}`, {
      method, cache: "no-store",
      headers: { apikey: sbKey, Authorization: `Bearer ${token}`, Prefer: "return=representation", ...(body ? { "Content-Type": type } : {}) },
      body: body instanceof Blob ? body : body ? JSON.stringify(body) : undefined,
    });
    const t = await r.text();
    if (!r.ok) {
      if (r.status === 401) throw new Error("সেশন শেষ। আবার লগইন করুন।");
      if (t.includes("not_processed")) throw new Error("PDF প্রসেসিং সফল না হলে প্রকাশ করা যাবে না।");
      if (t.includes("foreign key")) throw new Error("এই ক্যাটাগরিতে পরীক্ষা আছে, তাই মোছা যাবে না।");
      throw new Error(`ব্যর্থ হয়েছে (${r.status}) ${t.slice(0, 120)}`);
    }
    return t ? JSON.parse(t) : null;
  }, []);

  const load = useCallback(async () => {
    const [c, e] = await Promise.all([api("/rest/v1/rc_categories?order=sort,id"), api("/rest/v1/rc_exams?order=id.desc")]);
    setCats(c); setExams(e);
  }, [api]);
  useEffect(() => { load().catch((e) => setMsg(`${e.message} (result_checker.sql চালানো হয়েছে কি না দেখুন)`)); }, [load]);

  async function run(fn: () => Promise<unknown>, ok = "সেভ হয়েছে") {
    setBusy(true); setMsg("");
    try { await fn(); setMsg(ok); } catch (e) { setMsg((e as Error).message); }
    await load().catch(() => {});
    setBusy(false);
  }
  const patch = (id: number, b: object) => api(`/rest/v1/rc_exams?id=eq.${id}`, "PATCH", b);

  function save() {
    const { id, ...f } = form;
    if (!f.name.trim() || !f.category_id) return setMsg("ক্যাটাগরি ও পরীক্ষার নাম দিন।");
    const body = { ...f, published_on: f.published_on || new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }) };
    run(async () => { await (id ? patch(id, body) : api("/rest/v1/rc_exams", "POST", body)); setForm(blank); });
  }

  async function upload(x: Exam, file: File) {
    if (file.type !== "application/pdf") return setMsg("শুধু PDF দিন।");
    setBusy(true); setMsg("আপলোড হচ্ছে...");
    const path = `${x.id}/${Date.now()}.pdf`;
    try {
      // আগে Draft ও "প্রসেসিং", যাতে মাঝপথে থেমে গেলে পুরোনো রোল প্রকাশিত না থাকে
      await patch(x.id, { status: "draft", proc_status: "processing", proc_note: "" });
      await api(`/storage/v1/object/result-pdfs/${path}`, "POST", file, "application/pdf");
      const pdf = await readPdf(file, setMsg);
      const r = pickRolls(pdf.text, Number(latin(len)) || 0);
      if (!r.rolls.length) throw new Error("PDF থেকে কোনো রোল পাওয়া যায়নি।");
      const note = [
        `${bnDigits(pdf.pages)} পৃষ্ঠা, ${bnDigits(r.len)} ডিজিটের রোল`,
        `প্রথম কয়েকটি: ${r.rolls.slice(0, 5).join(", ")}`,
        pdf.ocrPages.length ? `OCR পৃষ্ঠা: ${pdf.ocrPages.join(", ")} (সর্বনিম্ন নিশ্চয়তা ${pdf.confidence}%) — মূল PDF-এর সাথে মিলিয়ে দেখুন` : "",
        pdf.empty.length ? `সংখ্যা পাওয়া যায়নি যে পৃষ্ঠায়: ${pdf.empty.join(", ")}` : "",
        r.skipped.length ? `বাদ দেওয়া সংখ্যা (${r.skipped.length}টি): ${r.skipped.slice(0, 8).join(", ")}` : "",
      ].filter(Boolean).join(" | ");
      setMsg("রোল সেভ হচ্ছে...");
      const n = await api("/rest/v1/rpc/rc_save_rolls", "POST", { p_exam: x.id, p_rolls: r.rolls, p_path: path, p_note: note });
      if (x.pdf_path) await api(`/storage/v1/object/result-pdfs/${x.pdf_path}`, "DELETE").catch(() => {});
      setMsg(`সফল: ${bnDigits(n)}টি রোল পাওয়া গেছে। কয়েকটি রোল যাচাই করে Publish করুন।`);
    } catch (e) {
      const m = (e as Error)?.message || "PDF পড়া যায়নি";
      await patch(x.id, { proc_status: "failed", proc_note: m.slice(0, 300) }).catch(() => {});
      setMsg(m);
    }
    await load().catch(() => {});
    setBusy(false);
  }

  async function verify(x: Exam) {
    const list = latin(test[x.id] || "").match(/\d+/g)?.slice(0, 20) || [];
    if (!list.length) return;
    try {
      const rows: { roll: string }[] = await api(`/rest/v1/rc_rolls?exam_id=eq.${x.id}&roll=in.(${list.join(",")})&select=roll`);
      setFound((f) => ({ ...f, [x.id]: list.map((n) => `${n} ${rows.some((r) => r.roll === n) ? "✅" : "❌"}`).join("  ") }));
    } catch (e) { setMsg((e as Error).message); }
  }

  const del = (x: Exam) => confirm(`"${x.name}" স্থায়ীভাবে মুছবেন?`) && run(async () => {
    if (x.pdf_path) await api(`/storage/v1/object/result-pdfs/${x.pdf_path}`, "DELETE").catch(() => {});
    await api(`/rest/v1/rc_exams?id=eq.${x.id}`, "DELETE");
  }, "মুছা হয়েছে");

  function editCat(c?: Cat) {
    const name = prompt("ক্যাটাগরির নাম", c?.name || "")?.trim();
    if (!name) return;
    const icon = prompt(`আইকন: ${ICONS.map((i) => i[0]).join(" / ")}`, c?.icon || "other")?.trim() || "other";
    const sort = Number(prompt("ক্রম (ছোট সংখ্যা আগে)", String(c?.sort ?? 10))) || 10;
    run(() => api(c ? `/rest/v1/rc_categories?id=eq.${c.id}` : "/rest/v1/rc_categories", c ? "PATCH" : "POST", { name, icon, sort }));
  }

  return (
    <div className="rca">
      <style>{`.rca{max-width:900px;margin:0 auto;padding:14px;display:grid;gap:10px;color:#2a1e27}
.rca-c{background:#fff;border:1px solid #ebdde6;border-radius:12px;padding:12px;display:grid;gap:8px;overflow-wrap:anywhere}
.rca input,.rca select{font:inherit;font-size:16px;border:1px solid #e0ccd8;border-radius:10px;padding:7px 10px;min-width:0;width:100%;background:#fff;color:inherit}
.rca button{font:inherit;border:1px solid #b0006d;border-radius:10px;padding:5px 12px;background:#fff;color:#8a0053;cursor:pointer}
.rca button.p{background:#b0006d;color:#fff}.rca button:disabled{opacity:.5}
.rca-r{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.rca small{color:#6b5863}`}</style>
      {msg && <div className="rca-c" role="status" style={{ position: "sticky", top: 60, zIndex: 5, borderColor: "#b0006d" }}>{msg}</div>}

      <div className="rca-c">
        <b>ক্যাটাগরি</b>
        {cats.map((c) => (
          <div className="rca-r" key={c.id}>
            <span style={{ flex: 1 }}>{c.name} {!c.is_active && <small>(লুকানো)</small>}</span>
            <button type="button" onClick={() => editCat(c)}>সম্পাদনা</button>
            <button type="button" onClick={() => run(() => api(`/rest/v1/rc_categories?id=eq.${c.id}`, "PATCH", { is_active: !c.is_active }))}>{c.is_active ? "লুকান" : "দেখান"}</button>
            <button type="button" onClick={() => confirm("মুছবেন?") && run(() => api(`/rest/v1/rc_categories?id=eq.${c.id}`, "DELETE"), "মুছা হয়েছে")}>মুছুন</button>
          </div>
        ))}
        <div className="rca-r"><button type="button" onClick={() => editCat()}>+ নতুন ক্যাটাগরি</button></div>
      </div>

      <div className="rca-c">
        <b>{form.id ? "ফলাফল সম্পাদনা" : "নতুন ফলাফল"}</b>
        <select aria-label="ক্যাটাগরি" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}>
          <option value={0}>ক্যাটাগরি বেছে নিন</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input placeholder="পরীক্ষার নাম" aria-label="পরীক্ষার নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="পরীক্ষার ধাপ (যেমন: লিখিত)" aria-label="পরীক্ষার ধাপ" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} />
        <input type="date" aria-label="ফলাফল প্রকাশের তারিখ" value={form.published_on} onChange={(e) => setForm({ ...form, published_on: e.target.value })} />
        <div className="rca-r">
          <button type="button" className="p" disabled={busy} onClick={save}>{form.id ? "আপডেট" : "তৈরি করুন"}</button>
          {!!form.id && <button type="button" onClick={() => setForm(blank)}>বাতিল</button>}
        </div>
      </div>

      <label className="rca-c">রোল কত ডিজিটের? (ঐচ্ছিক, PDF আপলোডের আগে দিন)
        <input inputMode="numeric" value={len} onChange={(e) => setLen(e.target.value)} placeholder="ফাঁকা রাখলে নিজে ঠিক করবে" />
      </label>

      {exams.map((x) => (
        <div className="rca-c" key={x.id}>
          <b>{x.name}</b>
          <small>{cats.find((c) => c.id === x.category_id)?.name} · {x.stage} · {x.published_on} · {STAT[x.status]}</small>
          <div>PDF: {PROC[x.proc_status]} · মোট রোল: <b>{bnDigits(x.roll_count)}</b></div>
          {x.proc_note && <small>{x.proc_note}</small>}
          <label>PDF আপলোড/বদল<input type="file" accept="application/pdf" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(x, f); }} /></label>
          {x.proc_status === "done" && <>
            <div className="rca-r">
              <input style={{ flex: 1 }} placeholder="যাচাইয়ের রোল (কমা দিয়ে)" aria-label="যাচাইয়ের রোল" value={test[x.id] || ""} onChange={(e) => setTest({ ...test, [x.id]: e.target.value })} />
              <button type="button" onClick={() => verify(x)}>যাচাই</button>
            </div>
            {found[x.id] && <div>{found[x.id]}</div>}
          </>}
          <div className="rca-r">
            {x.status !== "published"
              ? <button type="button" className="p" disabled={busy || x.proc_status !== "done"} onClick={() => run(() => patch(x.id, { status: "published" }), "প্রকাশ হয়েছে")}>Publish</button>
              : <button type="button" onClick={() => run(() => patch(x.id, { status: "draft" }))}>Draft করুন</button>}
            <button type="button" onClick={() => run(() => patch(x.id, { status: x.status === "archived" ? "draft" : "archived" }))}>{x.status === "archived" ? "Unarchive" : "Archive"}</button>
            <button type="button" onClick={() => { setForm({ id: x.id, category_id: x.category_id, name: x.name, stage: x.stage, published_on: x.published_on }); scrollTo(0, 0); }}>সম্পাদনা</button>
            <button type="button" disabled={busy} onClick={() => del(x)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
