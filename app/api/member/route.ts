import { sbUrl } from "../../lib/supabase";

const get = (req: Request, n: string) => req.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${n}=([^;]+)`))?.[1] ?? "";

export async function POST(req: Request) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return Response.json({ error: "not_configured" }, { status: 500 });
  if (!req.headers.get("content-type")?.includes("application/json")) return Response.json({ error: "forbidden" }, { status: 415 });
  const { action, args } = await req.json().catch(() => ({}));
  if (!["register", "login", "logout", "me", "pay", "update"].includes(action)) return Response.json({ error: "forbidden" }, { status: 400 });
  const auth = action === "register" || action === "login";
  const token = auth ? crypto.randomUUID() + crypto.randomUUID() : get(req, "bnj_ms");
  const r = await fetch(`${sbUrl}/rest/v1/rpc/${action === "update" ? "member_update" : "member_api"}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(action === "update" ? { p_token: token, a: args ?? {} } : { p_action: action, p_token: token, p_guest: get(req, "bnj_gid") || null, p_ip: req.headers.get("cf-connecting-ip") ?? "", a: args ?? {} }),
  });
  const data: any = await r.json().catch(() => ({}));
  if (action === "me" && data?.id && !data.premium) data.exams = [];
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (data?.ok && (auth || action === "logout"))
    headers.set("Set-Cookie", `bnj_ms=${auth ? token : ""}; Path=/; Max-Age=${auth ? 2592000 : 0}; HttpOnly; Secure; SameSite=Lax`);
  return Response.json(r.ok ? data : { error: "server" }, { status: r.ok ? 200 : 500, headers });
}
