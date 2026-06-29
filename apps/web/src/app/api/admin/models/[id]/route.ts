import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as modelService from "@kawaii/core/admin/models/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const model = await modelService.updateModel(id, body);
    return NextResponse.json(model);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await modelService.deleteModel(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
