import { NextResponse } from "next/server";
import { searchAll } from "../../lib/search";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") || "";
  const data = await searchAll(q, 5);
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
