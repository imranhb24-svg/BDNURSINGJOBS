import { sbUrl } from "../../lib/supabase";

export async function POST(req: Request) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return Response.json({ error: "not_configured" }, { status: 500 });
  if (!req.headers.get("content-type")?.includes("application/json")) return Response.json({ error: "forbidden" }, { status: 415 });
  const { done } = await req.json().catch(() => ({}));
  const token = req.headers.get("cookie")?.match(/(?:^|;\s*)bnj_ms=([^;]+)/)?.[1] ?? "";
  const r = await fetch(`${sbUrl}/rest/v1/rpc/member_learn`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_token: token, p_done: typeof done === "string" ? done : null }) });
  const data = await r.json().catch(() => ({}));
  return Response.json(r.ok ? data : { error: "server" }, { status: r.ok ? 200 : 500, headers: { "Cache-Control": "no-store" } });
}
