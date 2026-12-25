import { sbUrl, sbKey } from "../lib/supabase";
import type { Job } from "./data";

import { PAGE_SIZE, SORTS } from "./consts";
export { PAGE_SIZE, TYPES, SORTS } from "./consts";

export type JobQuery = { q: string; type: string; district: string; sort: string; page: number };

// PostgREST-এর বিশেষ চিহ্ন বাদ দেওয়া হয় যেন সার্চ কোয়েরি ভাঙতে না পারে
const cleanQ = (s: string) => s.replace(/[,()*%\\"':;]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);

async function rest(path: string, count = false) {
  const r = await fetch(`${sbUrl}/rest/v1/${path}`, {
    headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, ...(count ? { Prefer: "count=exact" } : {}) },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(String(r.status));
  const cr = r.headers.get("content-range") || "";
  const total = Number(cr.split("/")[1]);
  return { data: (await r.json()) as any[], total: Number.isFinite(total) ? total : 0 };
}

// সার্ভার-সাইড ফিল্টার + সর্ট + ৫টি করে পেজিনেশন; মোট সংখ্যা ডাটাবেস থেকেই আসে
export async function fetchJobs(q: JobQuery): Promise<{ jobs: Job[]; total: number; page: number; error: boolean }> {
  if (!sbUrl || !sbKey) return { jobs: [], total: 0, page: 1, error: true };
  const f: string[] = [];
  if (q.type !== "সব") f.push(`type=eq.${encodeURIComponent(q.type)}`);
  if (q.district) f.push(`district=eq.${encodeURIComponent(q.district)}`);
  const k = cleanQ(q.q);
  if (k) { const e = encodeURIComponent(k); f.push(`or=(title.ilike.*${e}*,org.ilike.*${e}*,district.ilike.*${e}*)`); }
  const order = (SORTS.find((s) => s.k === q.sort) || SORTS[0]).order;
  const run = (page: number) => rest(`jobs?select=*&${f.join("&")}${f.length ? "&" : ""}order=${order}&limit=${PAGE_SIZE}&offset=${(page - 1) * PAGE_SIZE}`, true);
  try {
    let page = Math.max(1, q.page);
    let res = await run(page);
    const pages = Math.max(1, Math.ceil(res.total / PAGE_SIZE));
    if (page > pages) { page = pages; res = await run(page); }
    return { jobs: res.data as Job[], total: res.total, page, error: false };
  } catch {
    return { jobs: [], total: 0, page: 1, error: true };
  }
}

export async function fetchDistricts(): Promise<string[]> {
  if (!sbUrl || !sbKey) return [];
  try {
    const { data } = await rest("jobs?select=district&district=not.is.null&limit=2000");
    const set = new Set<string>();
    for (const r of data) { const d = String(r.district || "").trim(); if (d) set.add(d); }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "bn"));
  } catch { return []; }
}
