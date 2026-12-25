"use client";
import { useEffect, useState } from "react";
import { sbUrl, sbKey } from "../../lib/supabase";

type Pay = { id: number; exam_id: number; name: string; mobile: string; method: string; trx_id: string; amount: number; status: string };

export default function Payments({ token }: { token: string }) {
  const [rows, setRows] = useState<Pay[]>([]);
  const [num, setNum] = useState({ bkash: "", nagad: "" });
  const [msg, setMsg] = useState("");
  async function api(path: string, method = "GET", body?: object) {
    const r = await fetch(`${sbUrl}/rest/v1/${path}`, { method, body: body && JSON.stringify(body), headers: { apikey: sbKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json" } });
    if (!r.ok) throw new Error(await r.text());
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  const fail = () => setMsg("কাজটি হয়নি। mcq_payments.sql চালানো হয়েছে কি না দেখুন।");
  const load = () => api("mcq_payments?select=*&order=id.desc&limit=200").then(setRows).catch(fail);
  useEffect(() => { load(); api("mcq_pay_settings?id=eq.1").then((d) => d?.[0] && setNum({ bkash: d[0].bkash || "", nagad: d[0].nagad || "" })).catch(fail); }, []);
  const save = () => api("mcq_pay_settings?id=eq.1", "PATCH", num).then(() => setMsg("নম্বর সেভ হয়েছে।")).catch(fail);
  const mark = (id: number, status: string) => api(`mcq_payments?id=eq.${id}`, "PATCH", { status }).then(load).catch(fail);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <label className="f"><span>বিকাশ নম্বর</span><input className="inp" value={num.bkash} onChange={(e) => setNum({ ...num, bkash: e.target.value })} /></label>
      <label className="f"><span>নগদ নম্বর</span><input className="inp" value={num.nagad} onChange={(e) => setNum({ ...num, nagad: e.target.value })} /></label>
      <button className="gb on" onClick={save}>নম্বর সেভ করুন</button>
      {msg && <p>{msg}</p>}
      <p>অনুমোদনের আগে বিকাশ/নগদ অ্যাপে TrxID ও টাকার পরিমাণ মিলিয়ে নিন।</p>
      {rows.map((p) => (
        <div key={p.id} style={{ background: "#fff", borderRadius: 12, padding: 12 }}>
          <b>{p.name}</b> · {p.mobile}<br />পরীক্ষা #{p.exam_id} · {p.method} · {p.trx_id} · {p.amount} টাকা · {p.status === "approved" ? "অনুমোদিত" : p.status === "rejected" ? "বাতিল" : "অপেক্ষমাণ"}
          <div className="row"><button className="gb" onClick={() => mark(p.id, "approved")}>অনুমোদন</button><button className="gb" onClick={() => mark(p.id, "rejected")}>বাতিল</button></div>
        </div>
      ))}
    </div>
  );
}
