"use client";
import { useEffect, useState } from "react";
import Icon from "../account/Icon";
import "../account/premium.css";

const PERKS = [["clock", "আনলিমিটেড পরীক্ষা"], ["book", "বেশি প্রশ্ন নির্বাচন"], ["job", "সব বিষয়ের পরীক্ষা"], ["user", "ব্যক্তিগত পরীক্ষার ইতিহাস"], ["star", "নীল Verified Badge"], ["book", "বিস্তারিত ফলাফল সংরক্ষণ"]] as const;

export default function PremiumPopup() {
  const [show, setShow] = useState(false);
  const [member, setMember] = useState(false);
  useEffect(() => {
    fetch("/api/member", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"action":"me"}' })
      .then((r) => r.json()).then((d) => setMember(!!d.id)).catch(() => {});
    const on = () => setShow(true);
    window.addEventListener("bnj-premium", on);
    return () => window.removeEventListener("bnj-premium", on);
  }, []);
  return (
    <>
      {member && <p style={{ textAlign: "center" }}><a href="/account">👤 আমার প্রোফাইল</a></p>}
      {show && (
        <div role="dialog" aria-modal="true" aria-label="Premium Membership" style={{ position: "fixed", inset: 0, zIndex: 1000, background: "#3d0a3599", display: "flex", padding: 14, overflow: "auto" }}>
          <div className="pm" style={{ margin: "auto", width: "100%", maxWidth: 400, background: "#fff", borderRadius: 24, overflow: "hidden", gap: 10, paddingBottom: 14 }}>
            <div className="pm-card pm-dark" style={{ borderRadius: 0, position: "relative", padding: "18px 40px" }}>
              <div style={{ fontSize: 40, lineHeight: 1 }}>👑</div>
              <b style={{ fontSize: 21 }}>Premium Membership</b>
              <div>MCQ পরীক্ষায় আরও বেশি সুবিধা পান!</div>
              <button aria-label="বন্ধ করুন" onClick={() => setShow(false)} style={{ position: "absolute", top: 10, right: 10, width: 34, height: 34, borderRadius: 99, border: 0, fontSize: 20 }}>×</button>
            </div>
            <div style={{ display: "grid", gap: 10, padding: "0 12px" }}>
              <b style={{ textAlign: "center" }}>★ Premium সুবিধা:</b>
              <div className="pm-grid2">{PERKS.map(([i, t]) => <div className="pm-tile" key={t}><Icon n={i} />{t}</div>)}</div>
              <div className="pm-card pm-dark" style={{ borderRadius: 99, padding: 8, fontWeight: 700 }}>মূল্য: মাত্র <span style={{ color: "#ffc933", fontSize: 28 }}>৳২০</span> / ৭ দিন</div>
              <a className="pm-btn" href="/account">👑 প্রিমিয়াম নিন</a>
              <button className="pm-btn pm-line" onClick={() => setShow(false)}>পরে চেষ্টা করুন</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
