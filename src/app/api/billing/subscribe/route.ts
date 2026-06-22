import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { createSubscriptionIntent } from "@/lib/billing/service";
import { handleServiceError } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const result = await createSubscriptionIntent(userId, body);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
