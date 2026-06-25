import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { resumeSubscription } from "@/lib/billing/plan-change";
import { handleServiceError } from "@/lib/validation";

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
