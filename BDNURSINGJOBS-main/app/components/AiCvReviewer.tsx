"use client";

import { useState } from "react";

export default function AiCvReviewer() {
  const [targetRole, setTargetRole] = useState("");
  const [cvText, setCvText] = useState("");
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setReview("");

    try {
      const res = await fetch("/api/cv-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cvText, targetRole }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।");
      } else {
        setReview(data.review);
      }
    } catch {
      setError("নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel" style={{ padding: 24 }}>
      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>তাৎক্ষণিক AI CV রিভিউ (ফ্রি/দ্রুত যাচাই)</h2>
      <p style={{ margin: "0 0 20px", color: "#6B5863", lineHeight: 1.6 }}>
        নিচে আপনার CV-এর লেখা পেস্ট করুন—AI আপনার CV বিশ্লেষণ করে শক্তি, ঘাটতি ও উন্নতির পরামর্শ দেবে। আরও নিখুঁতভাবে তৈরি বা কাস্টমাইজ করতে চাইলে উপরের সার্ভিস থেকে অর্ডার করতে পারেন।
      </p>

      <form onSubmit={handleReview} style={{ display: "grid", gap: 14 }}>
        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
            লক্ষ্যবস্তু পদ (ঐচ্ছিক)
          </label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="যেমন: Senior Staff Nurse, ICU Nurse, Midwife"
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 8,
              border: "1px solid #d1d5db",
              fontSize: 15,
            }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
            আপনার CV-এর সম্পূর্ণ লেখা *
          </label>
          <textarea
            rows={8}
            required
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="আপনার নাম, শিক্ষাগত যোগ্যতা, BNC রেজিস্ট্রেশন/ডিপ্লোমা বা BSc তথ্য, ক্লিনিক্যাল অভিজ্ঞতা ও স্কিল এখানে পেস্ট করুন..."
            style={{
              width: "100%",
              padding: 12,
              borderRadius: 8,
              border: "1px solid #d1d5db",
              fontSize: 15,
              lineHeight: 1.5,
            }}
          />
        </div>

        {error && (
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              background: "#fef2f2",
              color: "#b91c1c",
              border: "1px solid #fecaca",
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={loading}
            className="btnp"
            style={{ cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "CV বিশ্লেষণ করা হচ্ছে..." : "AI দিয়ে CV রিভিউ করুন"}
          </button>
        </div>
      </form>

      {review && (
        <div
          style={{
            marginTop: 24,
            padding: 18,
            borderRadius: 10,
            background: "#fff",
            border: "1px solid #e5e7eb",
          }}
        >
          <h3 style={{ margin: "0 0 10px", fontSize: 18 }}>AI রিভিউ ফলাফল:</h3>
          <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, fontSize: 15 }}>
            {review}
          </div>
        </div>
      )}
    </div>
  );
}
