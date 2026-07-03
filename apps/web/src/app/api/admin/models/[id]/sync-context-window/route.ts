import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { syncModelContextWindow } from "@kawaii/core/admin/models/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const model = await syncModelContextWindow(id);
    return NextResponse.json(model);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
