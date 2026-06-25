import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import {
  createPaymentMethodSetupIntent,
  setDefaultPaymentMethodFromSetup,
} from "@/lib/billing/payment-method";
import { handleServiceError } from "@/lib/validation";

const finalizeSchema = z.object({
  setupIntentId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const userId = await requireSession();
    const body = await request.json().catch(() => ({}));

    if (typeof body === "object" && body !== null && "setupIntentId" in body) {
      const { setupIntentId } = finalizeSchema.parse(body);
      const result = await setDefaultPaymentMethodFromSetup(userId, setupIntentId);
      return NextResponse.json(result);
    }

    const result = await createPaymentMethodSetupIntent(userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
