import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as adminUserService from "@/lib/admin/users/service";
import { handleServiceError } from "@/lib/validation";

export async function GET() {
  try {
    await requireAdmin();
    const users = await adminUserService.listUsers();
    return NextResponse.json(users);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
