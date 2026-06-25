import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { getBalance } from "@/lib/credits/credit-service";
import { handleServiceError } from "@/lib/validation";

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
