import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { createSubscriptionCheckout } from "@kawaii/core/billing/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const result = await createSubscriptionCheckout(userId, body);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
