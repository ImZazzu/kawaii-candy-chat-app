import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { updateBillingAddress } from "@/lib/billing/service";
import { handleServiceError } from "@/lib/validation";

export async function PATCH(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const result = await updateBillingAddress(userId, body);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
