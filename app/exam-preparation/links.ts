// ছোট ও পরিষ্কার শেয়ার লিংক (শুধু ইংরেজি অক্ষর)
export const SLUG: Record<string, string> = { "বাংলা": "bangla", "ইংরেজি": "english", "সাধারণ জ্ঞান": "gk", "নার্সিং টেকনিক্যাল": "nursing", "গত বছরের প্রশ্ন": "previous" };
export const groupOf = (slug: string) => Object.keys(SLUG).find((g) => SLUG[g] === slug);
// বিষয় ও টপিকের ছোট কোড
export function code(subject: string, topic: string | null) {
  let h = 2166136261;
  for (const c of `${subject}|${topic || ""}`) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return (h >>> 0).toString(36);
}
export const examUrl = (query: string) => `${window.location.origin}/exam-preparation?${query}`;
