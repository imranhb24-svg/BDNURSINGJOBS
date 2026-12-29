// বাংলাদেশের আজকের তারিখের আগে শেষ হয়ে থাকলে আবেদন বন্ধ
export function isClosed(d?: string | null) {
  if (!d) return false;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  return d.slice(0, 10) < today;
}
