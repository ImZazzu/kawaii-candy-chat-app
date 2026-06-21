import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { createPortalSession } from "@/lib/billing/service";
import { handleServiceError } from "@/lib/validation";

export async function POST() {
  try {
    const userId = await requireSession();
    const result = await createPortalSession(userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
