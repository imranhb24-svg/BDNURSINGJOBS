import { sbGet } from "./supabase";
import { site } from "../site";
import { social } from "../social";
import { config } from "../config";

// সাইটের সেটিং। অ্যাডমিন থেকে বদলানো যায়। ডাটাবেসে না থাকলে নিচের ডিফল্ট মান ব্যবহার হয়।
export type Settings = {
  general: { name: string; description: string; email: string; phone: string; whatsapp: string; address: string };
  social: { facebook: string; telegram: string; youtube: string };
  announcement: { visible: string; text: string; link: string };
  hero: { pill: string; headline: string; highlight: string; subline: string; placeholder: string; image: string; image_m: string };
  footer: { about: string; copyright: string };
  cv: { price: string };
  counters: Record<string, string>;
  slides: Record<string, string>;
  pages: Record<string, string>;
  tabs: Record<string, string>;
  career: Record<string, string>;
};

export const DEFAULTS: Settings = {
  general: { name: "Bdnursingjobs", description: "বাংলাদেশের নার্সদের চাকরি ও ক্যারিয়ার প্ল্যাটফর্ম", email: site.email, phone: "", whatsapp: site.whatsapp, address: "ঢাকা, বাংলাদেশ" },
  social: { facebook: social.facebook, telegram: social.telegram, youtube: social.youtube },
  announcement: { visible: "auto", text: "", link: "" },
  hero: {
    pill: "বাংলাদেশের নার্সদের জন্য নির্ভরযোগ্য প্ল্যাটফর্ম",
    headline: "আপনার নার্সিং ক্যারিয়ারের সঠিক পথচলার সঙ্গী",
    highlight: "Bdnursingjobs",
    subline: "চাকরি খুঁজুন | CV তৈরি করুন | সর্বশেষ খবর জানুন",
    placeholder: "যেমন: স্টাফ নার্স, সরকারি চাকরি...",
    image: "", image_m: "",
  },
  footer: { about: "বাংলাদেশের নার্সদের জন্য একটি নির্ভরযোগ্য চাকরি ও ক্যারিয়ার প্ল্যাটফর্ম।", copyright: "Bdnursingjobs. সর্বস্বত্ব সংরক্ষিত" },
  cv: { price: config.cvPrice },
  slides: {"s2_pill": "নার্সিং চাকরি", "s2_title": "সরকারি ও বেসরকারি", "s2_gold": "নিয়োগ বিজ্ঞপ্তি", "s2_sub": "সর্বশেষ চাকরি ও আবেদনের তারিখ", "s2_img": "", "s3_pill": "পরীক্ষার প্রস্তুতি", "s3_title": "ঘরে বসে", "s3_gold": "মডেল টেস্ট দিন", "s3_sub": "MCQ ও কুইজে নিজেকে যাচাই করুন", "s3_img": "", "s4_pill": "CV সার্ভিস", "s4_title": "চাকরির আবেদনে", "s4_gold": "প্রফেশনাল CV", "s4_sub": "CV, কভার লেটার ও আবেদন সহায়তা", "s4_img": ""},
  counters: { cv: "360", visitors: "5000", mcq: "6000" },
  pages: {"news_t": "নিউজ", "news_i": "নার্সিং ও স্বাস্থ্য বিষয়ক সর্বশেষ সংবাদ।", "art_t": "আর্টিকেল", "art_i": "নার্সিং শিক্ষা ও পেশাগত বিষয়ে প্রয়োজনীয় লেখা।", "res_t": "ফলাফল", "res_i": "নিয়োগ ও ভর্তি পরীক্ষার ফলাফল এক জায়গায়।", "course_t": "কোর্সসমূহ", "course_i": "আপনার দক্ষতা বাড়ান, ক্যারিয়ার গড়ুন", "career_t": "ক্যারিয়ার", "career_i": "CV তৈরি, আবেদন সহায়তা ও ক্যারিয়ার গাইডলাইন।"},
  tabs: {"news1": "নিয়োগ", "news1k": "নিয়োগ, চাকরি", "news2": "শিক্ষা ও ভর্তি", "news2k": "শিক্ষা, ভর্তি, পরীক্ষা", "news3": "স্বাস্থ্য", "news3k": "স্বাস্থ্য, হাসপাতাল", "art1": "নার্সিং শিক্ষা", "art1k": "শিক্ষা, ভর্তি, কোর্স", "art2": "ক্যারিয়ার", "art2k": "ক্যারিয়ার, চাকরি, নিয়োগ", "art3": "পরীক্ষা প্রস্তুতি", "art3k": "পরীক্ষা, প্রস্তুতি", "res1": "নিয়োগ ফলাফল", "res1k": "নিয়োগ", "res2": "ভর্তি পরীক্ষার ফলাফল", "res2k": "ভর্তি"},
  career: {"cv_t": "CV তৈরি ও সার্ভিস", "cv_d": "প্রফেশনাল CV, কভার লেটার ও চাকরিতে আবেদন সেবা।", "cv_b": "সার্ভিস দেখুন", "guide_t": "ক্যারিয়ার গাইডলাইন", "guide_d": "নার্সিং পেশা ও শিক্ষা বিষয়ক প্রয়োজনীয় তথ্য ও লেখা।", "guide_b": "লেখা পড়ুন", "job_t": "চাকরির বিজ্ঞপ্তি", "job_d": "সরকারি ও বেসরকারি নার্সিং চাকরির সর্বশেষ বিজ্ঞপ্তি।", "job_b": "চাকরি দেখুন", "cta": "সঠিক ক্যারিয়ার গড়ুন, আমাদের সাথে থাকুন", "cta_b": "CV সার্ভিস দেখুন"},
};

export async function getSettings(): Promise<Settings> {
  const out: Settings = JSON.parse(JSON.stringify(DEFAULTS));
  const rows = await sbGet<{ key: string; value: Record<string, unknown> }>("site_settings", "");
  for (const r of rows) {
    const g = (out as any)[r.key];
    if (!g || !r.value || typeof r.value !== "object") continue;
    for (const k of Object.keys(g)) {
      const v = (r.value as any)[k];
      if (typeof v === "string" && (v || (r.key !== "pages" && r.key !== "career" && r.key !== "slides"))) g[k] = v; // শুধু লেখা নেওয়া হয়, HTML নয়
    }
  }
  return out;
}

// অ্যাডমিনের দেওয়া লিংক শুধু https://, http:// বা / দিয়ে শুরু হলে গ্রহণযোগ্য
export function safeHref(u: string): string {
  const t = (u || "").trim();
  return /^(https?:\/\/|\/)/i.test(t) ? t : "";
}

export function tabChips(tabs: Record<string, string>, prefix: string) {
  return [1, 2, 3]
    .map((i) => ({ label: tabs[`${prefix}${i}`] || "", kws: (tabs[`${prefix}${i}k`] || "").split(",").map((k) => k.trim()).filter(Boolean) }))
    .filter((c) => c.label && c.kws.length);
}
