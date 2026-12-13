import { ImageResponse } from "next/og";
import { sbUrl, sbKey } from "../../../lib/supabase";

// প্রতিটি পরীক্ষার জন্য আলাদা শেয়ার ছবি (PNG, ১২০০×৬৩০)।
// Facebook / WhatsApp / Messenger ক্রলার সরাসরি এই ছবি নামিয়ে নেয়; তথ্য সরাসরি Supabase থেকে আসে।
export const dynamic = "force-dynamic";

const BN = "০১২৩৪৫৬৭৮৯";
const toBn = (n: number | string) => String(n).replace(/\d/g, (d) => BN[Number(d)]);
const one = (t: unknown) => String(t ?? "").replace(/\s+/g, " ").trim();

let fontCache: Promise<[ArrayBuffer, ArrayBuffer]> | null = null;
function loadFonts(origin: string) {
  if (!fontCache) {
    const get = async (f: string) => {
      const r = await fetch(`${origin}/fonts/${f}`);
      if (!r.ok) throw new Error("font");
      return r.arrayBuffer();
    };
    fontCache = Promise.all([get("SolaimanLipi-Regular.ttf"), get("SolaimanLipi-Bold.ttf")]);
    fontCache.catch(() => { fontCache = null; });
  }
  return fontCache;
}

async function getExam(id: string): Promise<any | null> {
  if (!sbUrl || !sbKey) return null;
  try {
    const r = await fetch(`${sbUrl}/rest/v1/rpc/get_exam_share_meta`, {
      method: "POST",
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: Number(id) }),
      cache: "no-store",
    });
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.id ? j : null;
  } catch {
    return null;
  }
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const origin = new URL(req.url).origin;
  const fallback = () => Response.redirect(`${origin}/og-default.png`, 302);
  if (!/^\d+$/.test(id)) return fallback();
  const ex = await getExam(id);
  if (!ex) return fallback();
  let fonts: [ArrayBuffer, ArrayBuffer];
  try { fonts = await loadFonts(origin); } catch { return fallback(); }

  const rows: [string, string][] = [];
  const subject = one(ex.subject) || one(ex.topic);
  if (subject) rows.push(["বিষয়", subject]);
  if (one(ex.course_name)) rows.push(["কোর্স", one(ex.course_name)]);
  if (Number(ex.duration_minutes) > 0) rows.push(["সময়", `${toBn(ex.duration_minutes)} মিনিট`]);
  if (Number(ex.question_count) > 0) rows.push(["মোট প্রশ্ন", `${toBn(ex.question_count)}টি`]);
  const title = one(ex.title);
  const tSize = title.length > 70 ? 50 : title.length > 40 ? 58 : 68;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "54px 64px", background: "linear-gradient(135deg,#B0006D 0%,#7A1BA8 100%)", color: "#fff", fontFamily: "SolaimanLipi" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>BD Nursing Jobs</div>
          <div style={{ display: "flex", fontSize: 26, padding: "6px 22px", borderRadius: 999, background: "rgba(255,255,255,.2)" }}>MCQ পরীক্ষা</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: tSize, fontWeight: 700, lineHeight: 1.35, lineClamp: 3, marginBottom: 26 }}>{title}</div>
          <div style={{ display: "flex", flexDirection: "column", padding: "20px 28px", borderRadius: 22, background: "rgba(255,255,255,.95)", color: "#2A1E27" }}>
            {rows.map(([k, v]) => (
              <div key={k} style={{ display: "flex", fontSize: 34, lineHeight: 1.55 }}>
                <div style={{ display: "flex", width: 210, fontWeight: 700, color: "#8A0053" }}>{k}:</div>
                <div style={{ display: "flex", flex: 1, lineClamp: 1 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, opacity: 0.9 }}>www.bdnursingjobs.com</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "SolaimanLipi", data: fonts[0], weight: 400, style: "normal" },
        { name: "SolaimanLipi", data: fonts[1], weight: 700, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    },
  );
}
