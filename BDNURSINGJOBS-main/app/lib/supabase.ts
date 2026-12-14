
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

export async function sbGet<T>(
  table: string,
  query = "select=*"
): Promise<T[]> {
  if (!sbUrl || !sbKey) return [];

  try {
    const url = `${sbUrl}/rest/v1/${table}?${query}`;

    const r = await fetch(url, {
      headers: {
        apikey: sbKey,
        Authorization: `Bearer ${sbKey}`,
      },
      cache: "no-store",
    });

    if (!r.ok) {
      console.error("Supabase Error:", table, r.status);
      return [];
    }

    return (await r.json()) as T[];
  } catch (error) {
    console.error("Supabase Fetch Error:", table, error);
    return [];
  }
}

export async function sbCount(table: string): Promise<number> {
  if (!sbUrl || !sbKey) return 0;

  try {
    const r = await fetch(
      `${sbUrl}/rest/v1/${table}?select=id`,
      {
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
        },
        cache: "no-store",
      }
    );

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

  return x.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
