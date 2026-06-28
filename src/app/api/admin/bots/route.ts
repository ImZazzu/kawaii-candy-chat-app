import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listAdminBots } from "@/lib/admin/bots/repository";
import { handleServiceError } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const result = await listAdminBots({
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
