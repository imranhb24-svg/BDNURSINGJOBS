import { sbUrl } from "../../lib/supabase";

const get = (req: Request, n: string) => req.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${n}=([^;]+)`))?.[1] ?? "";
const EMAIL: Record<string, string> = { email_get: "get", email_set: "set", forgot: "forgot", reset: "reset" };

async function mail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "BDNursingJobs <no-reply@bdnursingjobs.com>", to: [to], subject, text,
    }),
  });
  if (!r.ok) console.error("resend", r.status, await r.text());
  return r.ok;
}

export async function POST(req: Request) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return Response.json({ error: "not_configured" }, { status: 500 });
  if (!req.headers.get("content-type")?.includes("application/json")) return Response.json({ error: "forbidden" }, { status: 415 });
  const { action, args } = await req.json().catch(() => ({}));
  if (!["register", "login", "logout", "me", "pay", "update", ...Object.keys(EMAIL)].includes(action)) return Response.json({ error: "forbidden" }, { status: 400 });
  const a = args ?? {};
  const auth = action === "register" || action === "login";
  const token = auth ? crypto.randomUUID() + crypto.randomUUID() : get(req, "bnj_ms");
  const ip = req.headers.get("cf-connecting-ip") ?? "";
  const rpc = async (fn: string, body: object) => {
    const r = await fetch(`${sbUrl}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return { ok: r.ok, data: (await r.json().catch(() => ({}))) as any };
  };
  const email = (p_action: string, x: object) => rpc("member_email", { p_action, p_token: token, p_ip: ip, a: x });
  const member = () => rpc("member_api", { p_action: action, p_token: token, p_guest: get(req, "bnj_gid") || null, p_ip: ip, a });

  // মোবাইলের ঘরে ইমেইল দিলেও লগইন হবে
  const id = String(a.mobile ?? a.identifier ?? "").trim();
  let res;
  if (action === "update") res = await rpc("member_update", { p_token: token, a });
  else if (EMAIL[action]) res = await email(EMAIL[action], a);
  else if (action === "login" && id.includes("@")) res = await email("login", { email: id, password: a.password });
  else res = await member();
  let { ok, data } = res;

  if (action === "forgot" && data?.code) {
    const sent = await mail(String(a.email).trim(), "পাসওয়ার্ড রিসেট কোড",
      `আপনার BDNursingJobs পাসওয়ার্ড রিসেট কোড: ${data.code}\n\nকোডটি ১৫ মিনিট কার্যকর থাকবে। আপনি অনুরোধ না করে থাকলে এই ইমেইল উপেক্ষা করুন।`);
    data = sent ? { ok: true } : { error: "mail_failed" };
  }
  delete data?.code;
  if (action === "register" && data?.ok && String(a.email ?? "").trim()) {
    const e = await email("set", { email: a.email, password: a.password });
    if (!e.data?.ok) data = { ...data, email_error: e.data?.error ?? "server" };
    else {
      // নাম থেকে লিংক বানানো যায় এমন চিহ্ন বাদ; মেইল না গেলেও রেজিস্ট্রেশন হবে
      const name = String(a.name ?? "").replace(/[.:/@<>]/g, " ").trim().slice(0, 60);
      await mail(String(a.email).trim(), "অভিনন্দন! আপনার অ্যাকাউন্ট তৈরি হয়েছে",
        `প্রিয় ${name},\n\nঅভিনন্দন! BDNursingJobs-এ আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।\n\nনার্সিং চাকরির খবর, বিষয়ভিত্তিক MCQ ও মডেল টেস্ট পাবেন এখানে:\nhttps://bdnursingjobs.com\n\nশুভকামনা,\nBDNursingJobs`).catch(() => false);
    }
  }
  if (action === "me" && data?.id) {
    if (!data.premium) data.exams = [];
    data.email = (await email("get", {})).data?.email ?? null;
  }
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (data?.ok && (auth || action === "logout"))
    headers.set("Set-Cookie", `bnj_ms=${auth ? token : ""}; Path=/; Max-Age=${auth ? 2592000 : 0}; HttpOnly; Secure; SameSite=Lax`);
  return Response.json(ok ? data : { error: "server" }, { status: ok ? 200 : 500, headers });
}
