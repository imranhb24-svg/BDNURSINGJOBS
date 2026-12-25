// CV সার্ভিস ডেমো গ্যালারির সাধারণ টাইপ ও ক্যাটাগরি (পাবলিক পেজ ও অ্যাডমিন দুই জায়গাতেই ব্যবহৃত)।
export type DemoCategory = "cv_creation" | "cv_review" | "cover_letter" | "job_application";

export const DEMO_CATEGORIES: { key: DemoCategory; label: string }[] = [
  { key: "cv_creation", label: "CV তৈরি" },
  { key: "cv_review", label: "CV রিভিউ ও উন্নয়ন" },
  { key: "cover_letter", label: "কভার লেটার" },
  { key: "job_application", label: "চাকরিতে আবেদন" },
];

export const catLabel = (k: string) => DEMO_CATEGORIES.find((c) => c.key === k)?.label ?? k;

export type Demo = {
  id: string;
  category: DemoCategory;
  title: string;
  description?: string | null;
  thumb_url?: string | null;
  image_url?: string | null;
  before_url?: string | null;
  pdf_url?: string | null;
};
