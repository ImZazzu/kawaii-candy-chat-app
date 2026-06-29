import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listAdminCharacters } from "@kawaii/core/admin/characters/repository";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const result = await listAdminCharacters({
      q: searchParams.get("q") ?? undefined,
      visibility: searchParams.get("visibility") ?? undefined,
      featured: searchParams.get("featured") ?? undefined,
      badge: searchParams.get("badge") ?? undefined,
      page: Number(searchParams.get("page") ?? 1),
      limit: Number(searchParams.get("limit") ?? 25),
    });
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
