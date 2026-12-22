
export const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export type Row = {
  id: number | string;
  title: string;
  created_at: string;
  updated_at?: string | null;
  published_on?: string | null;
  summary?: string | null;
  body?: string | null;
  description?: string | null;
  link?: string | null;
  source_url?: string | null;
  image_url?: string | null;
};

// গতি বাড়াতে সার্ভারে ৬০ সেকেন্ডের ক্যাশ। অ্যাডমিনের পরিবর্তন সাইটে আসতে সর্বোচ্চ ১ মিনিট লাগতে পারে।
// শুধু সফল ফলাফল রাখা হয়।
const memo = new Map<string, { t: number; data: unknown[] }>();

async function cachedRows(url: string): Promise<unknown[] | number> {
  const hit = memo.get(url);
  if (hit && Date.now() - hit.t < 60_000) return hit.data;
  const r = await fetch(url, {
    headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
    cache: "no-store",
  });
  if (!r.ok) return r.status;
  const data = (await r.json()) as unknown[];
  if (memo.size >= 200) memo.clear();
  memo.set(url, { t: Date.now(), data });
  return data;
}

export async function sbGet<T>(
  table: string,
  query = "select=*"
): Promise<T[]> {
  if (!sbUrl || !sbKey) return [];

  try {
    const url = `${sbUrl}/rest/v1/${table}?${query}`;

    const rows = await cachedRows(url);

    if (typeof rows === "number") {
      console.error("Supabase Error:", table, rows);
      return [];
    }

    return structuredClone(rows) as T[];
  } catch (error) {
    console.error("Supabase Fetch Error:", table, error);
    return [];
  }
}

export async function sbCount(table: string): Promise<number> {
  if (!sbUrl || !sbKey) return 0;

  try {
    const rows = await cachedRows(`${sbUrl}/rest/v1/${table}?select=id`);

    return typeof rows === "number" ? 0 : rows.length;
  } catch {
    return 0;
  }
}

export function fmtDate(d?: string | null) {
  if (!d) return "—";

  const x = new Date(d);

  if (isNaN(x.getTime())) return "—";

  return x.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
