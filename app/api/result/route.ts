import { sbUrl } from "../../lib/supabase";

const FAILED = () => Response.json({ status: "failed" }, { status: 200, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!req.headers.get("content-type")?.includes("application/json")) return Response.json({ status: "failed" }, { status: 415 });
  const b: any = await req.json().catch(() => null);
  const exam = Number(b?.exam);
  const roll = String(b?.roll ?? "");
  if (!key || !Number.isSafeInteger(exam) || !/^\d{1,20}$/.test(roll)) return FAILED();
  try {
    const r = await fetch(`${sbUrl}/rest/v1/rpc/rc_verify`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_exam: exam, p_roll: roll, p_ip: req.headers.get("cf-connecting-ip") ?? "" }),
    });
    if (!r.ok) return FAILED();
    return Response.json(await r.json(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return FAILED();
  }
}
