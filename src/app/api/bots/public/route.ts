import { NextRequest, NextResponse } from "next/server";
import { listPublicBots } from "@/lib/bot/service";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const search = searchParams.get("q")?.trim();
  const tag = searchParams.get("tag")?.trim();
  const sort = searchParams.get("sort") === "popular" ? "popular" : "newest";

  const bots = await listPublicBots({ search, tag, sort });
  return NextResponse.json(bots);
}
