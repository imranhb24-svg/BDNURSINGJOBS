import { sbUrl } from "../../../lib/supabase";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function POST(req: Request) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return Response.json({ message: "not_configured" }, { status: 500 });
  if (!req.headers.get("content-type")?.includes("application/json")) return Response.json({ message: "forbidden" }, { status: 415 });
  const body = await req.json().catch(() => null);
  if (!body?.fn || typeof body.args !== "object") return Response.json({ message: "forbidden" }, { status: 400 });

  const old = req.headers.get("cookie")?.match(/(?:^|;\s*)bnj_gid=([^;]+)/)?.[1] ?? "";
  const gid = UUID.test(old) ? old : crypto.randomUUID();
  // সেশন শুধু HttpOnly cookie থেকে নেওয়া হয়
  body.args._s = req.headers.get("cookie")?.match(/(?:^|;\s*)bnj_ms=([^;]+)/)?.[1] ?? "";
  const r = await fetch(`${sbUrl}/rest/v1/rpc/guest_start_exam`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_guest: gid, p_ip: req.headers.get("cf-connecting-ip") ?? "", p_fn: body.fn, a: body.args }),
  });
  return new Response(await r.text(), {
    status: r.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Set-Cookie": `bnj_gid=${gid}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}

// অস্থায়ী পরীক্ষা: কোনো key-র মান দেখায় না, কোনো ডাটাও লেখে না
export async function GET() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const out: Record<string, unknown> = {
    url_set: !!sbUrl,
    key_set: !!key,
    key_type: key.startsWith("sb_secret_") ? "secret" : key.startsWith("sb_publishable_") ? "publishable (ভুল)" : key.startsWith("eyJ") ? "jwt" : key ? "অচেনা" : "নেই",
    key_has_space: key !== key.trim(),
  };
  if (sbUrl && key) {
    try {
      const r = await fetch(`${sbUrl}/rest/v1/rpc/guest_start_exam`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p_guest: crypto.randomUUID(), p_ip: "", p_fn: "check", a: {} }),
      });
      const d: any = await r.json().catch(() => ({}));
      out.status = r.status;
      out.result = d.message === "forbidden" ? "OK" : d.message;
    } catch (e) {
      out.result = (e as Error).message;
    }
  }
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
