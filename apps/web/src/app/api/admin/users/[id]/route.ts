import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as adminUserService from "@kawaii/core/admin/users/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const user = await adminUserService.updateUser(id, body);
    return NextResponse.json(user);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
