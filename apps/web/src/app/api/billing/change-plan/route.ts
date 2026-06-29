import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { changeSubscriptionPlan } from "@kawaii/core/billing/plan-change";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST(request: Request) {
  try {
    const userId = await requireSession();
    const body = await request.json();
    const result = await changeSubscriptionPlan(userId, body);

    if ("effectiveDate" in result) {
      return NextResponse.json({
        ...result,
        effectiveDate: result.effectiveDate.toISOString(),
      });
    }

    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
