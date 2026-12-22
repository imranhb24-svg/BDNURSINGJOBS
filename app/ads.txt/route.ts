import { site } from "../site";
import { sbGet } from "../lib/supabase";

export const dynamic = "force-dynamic";

// Google AdSense-এর ads.txt: অ্যাডমিনে AdSense চালু ও Publisher ID দেওয়া থাকলে স্বয়ংক্রিয়ভাবে তৈরি হয়
export async function GET() {
  let body = "# ads.txt — AdSense এখনো চালু নেই\n";
  if (site.adsenseClient) body = `google.com, ${site.adsenseClient.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`;
  else try {
    const rows = await sbGet<any>("ad_settings", "id=eq.1&select=adsense_enabled,adsense_client");
    const r = rows?.[0];
    if (r?.adsense_enabled && /^ca-pub-\d{10,20}$/.test(r.adsense_client || "")) {
      body = `google.com, ${String(r.adsense_client).replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`;
    }
  } catch {}
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
