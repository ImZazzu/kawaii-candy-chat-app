import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { changePassword } from "@kawaii/core/user/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function PATCH(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    await changePassword(userId, body);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    if (message === "Current password is incorrect") {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
