"use client";
import { useEffect, useState } from "react";
import { rpc, bn, fmtDT } from "../../lib/mcq";

export default function Members({ token }: { token: string }) {
  const [d, setD] = useState<any>(null);
  const [s, setS] = useState<any>({});
  const [msg, setMsg] = useState("");
  const call = (p_action: string, a: object = {}) =>
    rpc<any>("member_admin", { p_action, a }, token).then((x) => { setD(x); setS(x.settings); setMsg(""); }).catch(() => setMsg("কাজটি হয়নি।"));
  useEffect(() => { call("list"); }, []);
  if (!d) return <p>{msg || "লোড হচ্ছে..."}</p>;
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <h3>Premium সদস্য</h3>
      <p>{Object.entries(d.stats).map(([k, v]) => `${k}: ${bn(v as number)}`).join(" · ")}</p>
      {([["price", "মূল্য"], ["days", "মেয়াদ (দিন)"], ["daily_exams", "ফ্রি দৈনিক পরীক্ষা"], ["max_questions", "ফ্রি প্রশ্নসীমা"]] as const).map(([k, l]) => (
        <label className="f" key={k}><span>{l}</span><input className="inp" type="number" value={s[k]} onChange={(e) => setS({ ...s, [k]: Number(e.target.value) })} /></label>
      ))}
      <label><input type="checkbox" checked={s.enabled} onChange={(e) => setS({ ...s, enabled: e.target.checked })} /> দৈনিক সীমা চালু</label>
      <button className="gb on" onClick={() => call("settings", s)}>সেটিং সেভ</button>
      {msg && <p>{msg}</p>}
      {d.payments.map((p: any) => (
        <div key={p.id}>
          <b>{p.name}</b> {p.mobile} · {p.method} {p.sender} · {p.trx_id} · ৳{bn(p.amount)} · {fmtDT(p.created_at)} · {p.status}
          {p.status === "pending" && <div className="row">
            <button className="gb" onClick={() => confirm("টাকা পেয়েছেন?") && call("decide", { id: p.id, ok: true })}>Approve</button>
            <button className="gb" onClick={() => { const reason = prompt("বাতিলের কারণ"); if (reason !== null) call("decide", { id: p.id, ok: false, reason }); }}>Reject</button>
          </div>}
        </div>
      ))}
      {d.members.map((m: any) => (
        <div key={m.id}>
          <b>{m.name}</b> {m.mobile} · মেয়াদ {fmtDT(m.premium_until)}
          <div className="row">
            <button className="gb" onClick={() => { const n = prompt("কত দিন যোগ করবেন?"); if (n && Number(n) > 0) call("grant", { id: m.id, days: Math.floor(Number(n)) }); }}>Activate/Extend</button>
            <button className="gb" onClick={() => confirm("Premium বাতিল করবেন?") && call("grant", { id: m.id, days: 0 })}>Cancel</button>
            <button className="gb" onClick={() => { const password = prompt("নতুন পাসওয়ার্ড"); if (password) call("password", { id: m.id, password }); }}>পাসওয়ার্ড reset</button>
          </div>
        </div>
      ))}
    </div>
  );
}
