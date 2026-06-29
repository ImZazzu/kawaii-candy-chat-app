import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as adminUserService from "@kawaii/core/admin/users/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const result = await adminUserService.listUsers({
      q: searchParams.get("q") ?? undefined,
      role: searchParams.get("role") ?? undefined,
      plan: searchParams.get("plan") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
