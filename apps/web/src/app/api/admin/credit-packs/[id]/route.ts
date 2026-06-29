import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as creditPackService from "@kawaii/core/admin/credit-packs/service";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    idParamSchema.parse(id);
    const body = await req.json();
    const pack = await creditPackService.updateCreditPack(id, body);
    return NextResponse.json(pack);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    idParamSchema.parse(id);
    await creditPackService.deleteCreditPack(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
