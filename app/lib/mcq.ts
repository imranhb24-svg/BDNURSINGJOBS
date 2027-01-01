import { sbUrl, sbKey } from "./supabase";

// Supabase ফাংশন (RPC) ডাকার সহায়ক। ত্রুটির কোড Error.message-এ আসে।
export async function rpc<T = any>(fn: string, args: Record<string, unknown>, token?: string): Promise<T> {
  // পরীক্ষা শুরু সার্ভারের মাধ্যমে হয়, যাতে দৈনিক সীমা যাচাই করা যায়
  const start = /^(start_|retake_)/.test(fn);
  const r = await fetch(start ? "/api/exam/start" : `${sbUrl}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: start ? { "Content-Type": "application/json" } : { apikey: sbKey, Authorization: `Bearer ${token || sbKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(start ? { fn, args: { _min: typeof localStorage === "undefined" ? "" : localStorage.getItem("bnj_minutes") || "", ...args } } : args),
  });
  const t = await r.text();
  let d: any = null;
  try { d = t ? JSON.parse(t) : null; } catch {}
  if (d?.message === "daily_limit" && typeof window !== "undefined") window.dispatchEvent(new Event("bnj-premium"));
  if (!r.ok) throw new Error((d && d.message) || "error");
  return d as T;
}

const ERR: Record<string, string> = {
  invalid_name: "নাম কমপক্ষে ২ অক্ষরের লিখুন।",
  invalid_mobile: "সঠিক মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)।",
  invalid_email: "ইমেইল ঠিকানা সঠিক নয়।",
  exam_not_found: "পরীক্ষাটি পাওয়া যায়নি।",
  payment_required: "এটি পেইড পরীক্ষা। মডেল টেস্ট পাতায় পেমেন্ট করুন; অনুমোদন হলে একই মোবাইল নম্বর ও TrxID দিয়ে শুরু করুন।",
  duplicate_trx: "এই TrxID আগে জমা দেওয়া হয়েছে।",
  invalid_trx: "সঠিক TrxID দিন।",
  paid_not_available: "এই পরীক্ষা এখন চালু নেই।",
  not_started: "পরীক্ষা এখনো শুরু হয়নি।",
  exam_closed: "পরীক্ষার সময় শেষ হয়ে গেছে।",
  no_questions: "এই পরীক্ষায় এখনো প্রশ্ন যোগ হয়নি।",
  attempt_limit: "আপনি এই পরীক্ষায় সর্বোচ্চ সংখ্যকবার অংশ নিয়েছেন।",
  too_many: "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
  busy: "এখন অনেক চাপ। এক মিনিট পরে আবার চেষ্টা করুন।",
  not_found: "পরীক্ষার তথ্য পাওয়া যায়নি।",
  in_progress: "পরীক্ষা এখনো চলছে।",
  forbidden: "এই কাজের অনুমতি নেই।",
};
ERR.daily_limit = "আপনার আজকের দৈনিক পরীক্ষার সীমা শেষ।";
ERR.free_questions = "ফ্রি পরীক্ষায় সর্বোচ্চ ২০টি প্রশ্ন নেওয়া যাবে।";
ERR.all_seen = "এখানে আপনার জন্য নতুন প্রশ্ন আর বাকি নেই। “আগের তৈরি পরীক্ষা” থেকে আবার দিতে পারেন।";
export const errText = (e: unknown) => ERR[(e as Error)?.message] || "সংযোগে সমস্যা হয়েছে। ইন্টারনেট দেখে আবার চেষ্টা করুন।";

export const bn = (n: number | string | null | undefined) =>
  n === null || n === undefined || n === "" ? "—" : Number(n).toLocaleString("bn-BD", { maximumFractionDigits: 2 });

export const fmtDT = (d?: string | null) => {
  if (!d) return "—";
  const x = new Date(d);
  return isNaN(x.getTime()) ? "—" : x.toLocaleString("bn-BD", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
};

// পরীক্ষার প্রস্তুতি (Exam Preparation) বিভাগের সাত ধরনের কনটেন্ট + আগের টপিক প্র্যাকটিস (পুরনো ডাটার জন্য)।
export const TYPE_LABEL: Record<string, string> = {
  nursing_mcq: "নার্সিং MCQ",
  medical_mcq: "মেডিকেল ও হেলথ MCQ",
  govt_job: "সরকারি চাকরির প্রস্তুতি",
  previous_year: "আগের বছরের প্রশ্ন",
  model: "মডেল টেস্ট",
  subject: "বিষয়ভিত্তিক কুইজ",
  nursing_admission: "নার্সিং ভর্তি প্রস্তুতি",
  topic: "টপিক প্র্যাকটিস",
};
export const MAIN_TYPES = ["nursing_mcq", "medical_mcq", "govt_job", "previous_year", "model", "subject", "nursing_admission"];

export const fmtDur = (sec?: number | null) => {
  if (sec === null || sec === undefined) return "—";
  const m = Math.floor(sec / 60), s = sec % 60;
  return m > 0 ? `${bn(m)} মিনিট ${bn(s)} সেকেন্ড` : `${bn(s)} সেকেন্ড`;
};
