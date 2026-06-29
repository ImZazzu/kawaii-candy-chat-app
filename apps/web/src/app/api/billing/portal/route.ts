import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { createBillingPortalSession } from "@kawaii/core/billing/payment-method";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST() {
  try {
    const userId = await requireSession();
    const result = await createBillingPortalSession(userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
