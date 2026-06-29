import { NextRequest, NextResponse } from "next/server";
import { listPublicCharacters } from "@kawaii/core/characters/service";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const search = searchParams.get("q")?.trim();
  const tag = searchParams.get("tag")?.trim();
  const sort = searchParams.get("sort") === "popular" ? "popular" : "newest";

  const bots = await listPublicCharacters({ search, tag, sort });
  return NextResponse.json(bots);
}
