import { sbGet, fmtDate } from "./supabase";
import { rpc } from "./mcq";

export type SearchItem = { title: string; sub?: string; href: string; date?: string };
export type SearchGroup = { key: string; label: string; items: SearchItem[]; total: number };
export type SearchResponse = { q: string; groups: SearchGroup[]; total: number };

const BN = "০১২৩৪৫৬৭৮৯";
const toEn = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));
const toBn = (s: string) => s.replace(/\d/g, (d) => BN[+d]);
const norm = (s: string) => toEn(s).toLowerCase();

type Src = { key: string; label: string; table: string; href: (r: any) => string; sub?: (r: any) => string; fields: string[] };

// প্রতিটি টেবিলের সাম্প্রতিক সারি এনে সব টেক্সট ফিল্ডে খোঁজা হয় (বাংলা/ইংরেজি সংখ্যা দুটোই মিলবে)।
const SOURCES: Src[] = [
  { key: "jobs", label: "চাকরি", table: "jobs", href: (r) => `/jobs/${r.id}`, sub: (r) => [r.org, r.district].filter(Boolean).join(" · "), fields: ["title", "org", "district", "type", "salary", "qualification", "description"] },
  { key: "news", label: "নিউজ", table: "news", href: (r) => `/news/${r.id}`, fields: ["title", "summary", "body", "description"] },
  { key: "articles", label: "আর্টিকেল", table: "articles", href: (r) => `/articles/${r.id}`, fields: ["title", "summary", "body", "description"] },
  { key: "results", label: "রেজাল্ট", table: "results", href: (r) => `/results/${r.id}`, fields: ["title", "summary", "body", "description"] },
  { key: "courses", label: "কোর্স", table: "courses", href: () => `/courses`, sub: (r) => (r.price ? `${r.price} টাকা` : ""), fields: ["title", "name", "summary", "description"] },
];

function score(r: any, fields: string[], terms: string[]): number {
  const title = norm(String(r.title ?? r.name ?? ""));
  const hay = norm(fields.map((f) => (typeof r[f] === "string" ? r[f] : "")).join(" \n "));
  let s = 0;
  for (const t of terms) {
    if (!hay.includes(t)) return 0; // সব শব্দ মিলতে হবে
    s += title.includes(t) ? 10 : 1;
  }
  return s;
}

export async function searchAll(qRaw: string, perGroup = 5): Promise<SearchResponse> {
  const q = (qRaw || "").trim().slice(0, 80);
  if (q.length < 1) return { q, groups: [], total: 0 };
  const terms = norm(q).split(/\s+/).filter(Boolean);

  const tableGroups = await Promise.all(
    SOURCES.map(async (s): Promise<SearchGroup> => {
      let rows: any[] = [];
      try { rows = (await sbGet<any>(s.table, "order=created_at.desc&limit=500")) || []; } catch { rows = []; }
      const hits = rows
        .map((r) => ({ r, s: score(r, s.fields, terms) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s);
      return {
        key: s.key,
        label: s.label,
        total: hits.length,
        items: hits.slice(0, perGroup).map(({ r }) => ({
          title: String(r.title ?? r.name ?? ""),
          sub: s.sub?.(r) || undefined,
          href: s.href(r),
          date: r.published_on || r.created_at ? fmtDate(r.published_on ?? r.created_at) : undefined,
        })),
      };
    })
  );

  // MCQ পরীক্ষা (RPC দিয়ে প্রকাশিত পরীক্ষার তালিকা)
  let mcq: SearchGroup = { key: "mcq", label: "পরীক্ষার প্রস্তুতি", items: [], total: 0 };
  try {
    const exams = ((await rpc<any[]>("list_published_exams", {})) || []).filter((e) => score(e, ["title", "subject", "topic", "description"], terms) > 0);
    mcq = {
      key: "mcq", label: "পরীক্ষার প্রস্তুতি", total: exams.length,
      items: exams.slice(0, perGroup).map((e) => ({
        title: e.title,
        sub: [e.subject, e.topic].filter(Boolean).join(" › ") || undefined,
        href: `/exam-preparation?id=${e.id}`,
      })),
    };
  } catch { /* MCQ ছাড়াই চলবে */ }

  const order = ["jobs", "news", "articles", "mcq", "results", "courses"];
  const all = [...tableGroups, mcq].filter((g) => g.total > 0).sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  return { q, groups: all, total: all.reduce((n, g) => n + g.total, 0) };
}

export { toBn };
