import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { syncAllChatModelContextWindows } from "@kawaii/core/admin/models/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST() {
  try {
    await requireAdmin();
    const result = await syncAllChatModelContextWindows();
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
