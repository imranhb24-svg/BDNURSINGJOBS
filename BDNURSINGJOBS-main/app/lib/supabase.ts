export const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export type Row = {
  id: number;
  title: string;
  created_at: string;
  published_on?: string | null;
  summary?: string | null;
  body?: string | null;
  description?: string | null;
  link?: string | null;
  source_url?: string | null;
  image_url?: string | null;
};

// Supabase থেকে প্রকাশিত তথ্য পড়ে। সমস্যা হলে ফাঁকা তালিকা দেয়, সাইট ভাঙে না।
export async function sbGet<T>(table: string, query = ""): Promise<T[]> {
  if (!sbUrl || !sbKey) return [];
  try {
    const r = await fetch(`${sbUrl}/rest/v1/${table}?select=*&${query}`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      cache: "no-store",
    });
    if (!r.ok) return [];
    return (await r.json()) as T[];
  } catch {
    return [];
  }
}

// কতগুলো প্রকাশিত আইটেম আছে তার সংখ্যা
export async function sbCount(table: string): Promise<number> {
  if (!sbUrl || !sbKey) return 0;
  try {
    const r = await fetch(`${sbUrl}/rest/v1/${table}?select=id`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      cache: "no-store",
    });
    if (!r.ok) return 0;
    return ((await r.json()) as unknown[]).length;
  } catch {
    return 0;
  }
}

export function fmtDate(d?: string | null) {
  if (!d) return "—";
  const x = new Date(d);
  if (isNaN(x.getTime())) return "—";
  return x.toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
}
