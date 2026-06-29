import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { resumeSubscription } from "@kawaii/core/billing/plan-change";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST() {
  try {
    const userId = await requireSession();
    const result = await resumeSubscription(userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
