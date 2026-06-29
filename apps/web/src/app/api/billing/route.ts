import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getBillingOverview } from "@kawaii/core/billing/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    const userId = await requireSession();
    const overview = await getBillingOverview(userId);
    return NextResponse.json(overview);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
