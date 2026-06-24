import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getBillingAccount } from "@/lib/billing/service";
import { handleServiceError } from "@/lib/validation";

export async function GET() {
  try {
    const userId = await requireSession();
    const account = await getBillingAccount(userId);
    return NextResponse.json({
      ...account,
      subscription: account.subscription
        ? {
            ...account.subscription,
            currentPeriodEnd: account.subscription.currentPeriodEnd?.toISOString() ?? null,
          }
        : null,
    });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
