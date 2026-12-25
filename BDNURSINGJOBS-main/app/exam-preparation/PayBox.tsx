"use client";
import { useEffect, useState } from "react";
import { rpc, errText } from "../lib/mcq";

type Info = { access: string; price: number; bkash: string | null; nagad: string | null };

export default function PayBox({ examId, name, mobile, trx, setTrx }: { examId: number; name: string; mobile: string; trx: string; setTrx: (v: string) => void }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [method, setMethod] = useState("bkash");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setTrx(""); setMsg(""); setInfo(null); rpc<Info>("get_exam_payment_info", { p_exam_id: examId }).then(setInfo).catch(() => {}); }, [examId]);
  if (info?.access !== "paid") return null;
  async function send() {
    setBusy(true); setMsg("");
    try {
      await rpc("submit_mcq_payment", { p_exam_id: examId, p_name: name, p_mobile: mobile, p_method: method, p_trx: trx });
      setMsg("জমা হয়েছে। অনুমোদনের পর “পরীক্ষা শুরু করুন” চাপুন। TrxID লিখে রাখুন।");
    } catch (e) { setMsg(errText(e)); }
    setBusy(false);
  }
  const number = method === "bkash" ? info.bkash : info.nagad;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, margin: "14px 0", padding: 14, border: "1px solid #F0D5E5", borderRadius: 14 }}>
      <b>পরীক্ষার ফি: {Number(info.price).toLocaleString("bn-BD")} টাকা</b>
      <select className="mq-in" value={method} onChange={(e) => setMethod(e.target.value)}><option value="bkash">বিকাশ</option><option value="nagad">নগদ</option></select>
      <span>{number ? <>এই নম্বরে Send Money করুন: <b>{number}</b></> : "এই মাধ্যমে পেমেন্ট এখন চালু নেই।"}</span>
      <input className="mq-in" placeholder="Transaction ID (TrxID)" value={trx} onChange={(e) => setTrx(e.target.value)} />
      <button type="button" className="mq-btn o" disabled={busy || !number} onClick={send}>পেমেন্ট জমা দিন</button>
      {msg && <span role="status">{msg}</span>}
    </div>
  );
}
