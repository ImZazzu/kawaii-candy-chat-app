import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { fulfillSubscriptionFromSession } from "@kawaii/core/billing/subscription-checkout";
import { handleServiceError } from "@kawaii/core/validation";

const fulfillSchema = z.object({
  sessionId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const userId = await requireSession();
    const body = fulfillSchema.parse(await req.json());
    const result = await fulfillSubscriptionFromSession(userId, body.sessionId);
    return NextResponse.json(result);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
