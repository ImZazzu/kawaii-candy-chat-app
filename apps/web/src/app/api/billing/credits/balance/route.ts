import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getBalance } from "@kawaii/core/credits/credit-service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    const userId = await requireSession();
    const credits = await getBalance(userId);
    return NextResponse.json({ credits });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
