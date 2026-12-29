export const PAGE_SIZE = 5;
export const TYPES = ["সব", "সরকারি", "বেসরকারি", "এনজিও", "বিদেশে"];
export const SORTS = [
  { k: "latest", l: "সর্বশেষ প্রকাশিত আগে", order: "created_at.desc,id.desc" },
  { k: "oldest", l: "পুরোনো প্রকাশিত আগে", order: "created_at.asc,id.asc" },
  { k: "deadline", l: "আবেদনের শেষ তারিখ অনুযায়ী", order: "deadline.asc.nullslast,created_at.desc" },
];

