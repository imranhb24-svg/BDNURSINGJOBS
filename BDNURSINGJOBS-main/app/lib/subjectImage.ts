// পরীক্ষার বিষয় দেখে নিজে থেকে ছবি বেছে নেওয়া
const MAP: [string, RegExp][] = [
  ["english", /english|ইংরেজি/i],
  ["math", /math|গণিত/i],
  ["gk", /general knowledge|\bgk\b|সাধারণ জ্ঞান|বাংলাদেশ|আন্তর্জাতিক/i],
  ["ict", /\bict\b|computer|কম্পিউটার|তথ্য/i],
  ["anatomy", /anatomy|physiology|অ্যানাটমি|ফিজিওলজি|science|বিজ্ঞান/i],
  ["pharma", /pharma|ফার্মা|ওষুধ/i],
  ["midwifery", /midwif|obstetric|মিডওয়াইফ|প্রসূতি/i],
  ["nursing", /নার্সিং টেকনিক্যাল|technical|টেকনিক্যাল|fundamental|medical|surgical|পুষ্টি|community/i],
  ["bangla", /বাংলা(?!দেশ)|bangla/i],
];

export function subjectImage(subject?: string | null, title?: string | null) {
  // আগে বিষয়, বিষয়ে না মিললে শিরোনাম
  for (const text of [subject, title]) {
    const hit = text ? MAP.find(([, re]) => re.test(text)) : undefined;
    if (hit) return `/subjects/${hit[0]}.jpg?v=2`;
  }
  return /নার্স|nurs/i.test(`${subject || ""} ${title || ""}`) ? "/subjects/nursing.jpg?v=2" : "/subjects/mcq.jpg?v=2";
}
