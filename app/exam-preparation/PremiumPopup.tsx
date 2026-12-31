"use client";
import { useEffect, useState } from "react";

export default function PremiumPopup() {
  const [show, setShow] = useState(false);
  const [member, setMember] = useState(false);
  useEffect(() => {
    // প্রোফাইল link শুধু লগইন করা সদস্য দেখবেন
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
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, zIndex: 1000, background: "#0008", display: "grid", placeItems: "center", padding: 16 }}>
          <div className="sbx" style={{ maxWidth: 360, width: "100%" }}>
            <h3>আপনার দৈনিক পরীক্ষার সীমা শেষ!</h3>
            <span>আনলিমিটেড পরীক্ষা, সব বিষয়, ব্যক্তিগত ইতিহাস ও বিস্তারিত ফলাফল পেতে Premium Membership নিন।</span>
            <a className="sb-go" style={{ textAlign: "center", color: "#fff" }} href="/account">Premium নিন</a>
            <button className="sb-share" onClick={() => setShow(false)}>পরে চেষ্টা করুন</button>
          </div>
        </div>
      )}
    </>
  );
}
