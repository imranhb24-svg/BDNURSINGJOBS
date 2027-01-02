export const latin = (s: string) => s.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c)));
export const bnDigits = (s: string | number) => String(s).replace(/[0-9]/g, (c) => "০১২৩৪৫৬৭৮৯"[Number(c)]);

// PDF-এর লেখা থেকে রোল বাছাই। len = 0 হলে সবচেয়ে বেশি দেখা ডিজিট-সংখ্যাটি ধরা হয়;
// তাতে তারিখ, সাল বা পৃষ্ঠা নম্বর বাদ পড়ে।
export function pickRolls(text: string, len = 0) {
  const all: string[] = latin(text).match(/\d+/g) || [];
  if (!len) {
    const n = new Map<number, number>();
    for (const t of all) if (t.length >= 3) n.set(t.length, (n.get(t.length) || 0) + 1);
    len = [...n].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? 0;
  }
  const rolls = [...new Set(all.filter((t) => t.length === len && t.length <= 20))];
  const skipped = [...new Set(all.filter((t) => t.length !== len))];
  return { len, rolls, skipped };
}
