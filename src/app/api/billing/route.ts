import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getBillingOverview } from "@/lib/billing/service";
import { handleServiceError } from "@/lib/validation";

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
