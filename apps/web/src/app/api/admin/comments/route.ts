import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listAdminComments, deleteAdminComment } from "@kawaii/core/admin/comments/repository";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const result = await listAdminComments({
      q: searchParams.get("q") ?? undefined,
      page: Number(searchParams.get("page") ?? 1),
      limit: Number(searchParams.get("limit") ?? 25),
    });
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await deleteAdminComment(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
