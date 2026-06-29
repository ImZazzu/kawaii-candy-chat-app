import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import {
  createPaymentMethodSetupCheckout,
  finalizePaymentMethodSetupFromSession,
  setDefaultPaymentMethodFromSetup,
} from "@kawaii/core/billing/payment-method";
import { handleServiceError } from "@kawaii/core/validation";

const finalizeSchema = z.object({
  setupIntentId: z.string().min(1).optional(),
  sessionId: z.string().min(1).optional(),
});

export async function POST(request: Request) {
  try {
    const userId = await requireSession();
    const body = await request.json().catch(() => ({}));

    if (typeof body === "object" && body !== null && ("setupIntentId" in body || "sessionId" in body)) {
      const parsed = finalizeSchema.parse(body);
      if (parsed.sessionId) {
        const result = await finalizePaymentMethodSetupFromSession(userId, parsed.sessionId);
        return NextResponse.json(result);
      }
      if (parsed.setupIntentId) {
        const result = await setDefaultPaymentMethodFromSetup(userId, parsed.setupIntentId);
        return NextResponse.json(result);
      }
    }

    const result = await createPaymentMethodSetupCheckout(userId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
