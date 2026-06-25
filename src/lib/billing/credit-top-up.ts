import { grantCredits } from "@/lib/credits/credit-service";
import { CREDIT_TRANSACTION_TYPES } from "@/lib/credits/constants";
import { getStripe } from "./stripe";

export type FulfillCreditTopUpParams = {
  userId: string;
  packSlug: string;
  credits: number;
  referenceId: string;
};

type CheckoutSessionMetadata = {
  userId?: string;
  type?: string;
  packSlug?: string;
  credits?: string;
} | null | undefined;

function assertCreditTopUpSession(
  session: { metadata?: CheckoutSessionMetadata; payment_status?: string | null },
  userId: string
) {
  if (session.metadata?.userId !== userId) {
    throw new Error("Unauthorized");
  }
  if (session.metadata?.type !== "credit_top_up") {
    throw new Error("Invalid checkout session");
  }
}

export async function fulfillCreditTopUp(params: FulfillCreditTopUpParams) {
  const { userId, packSlug, credits, referenceId } = params;

  if (!userId || !packSlug || !Number.isFinite(credits) || credits <= 0 || !referenceId) {
    console.warn("[billing] Skipping credit top-up fulfillment: invalid metadata", params);
    return { granted: false, balance: null as number | null };
  }

  const result = await grantCredits(
    userId,
    credits,
    CREDIT_TRANSACTION_TYPES.topUp,
    referenceId,
    `Credit top-up: ${packSlug}`
  );

  if (!result.granted) {
    console.info("[billing] Credit top-up already fulfilled", { referenceId, userId });
  }

  return { granted: result.granted, balance: result.balance };
}

export async function fulfillCreditTopUpFromSession(userId: string, sessionId: string) {
  const stripe = getStripe();

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    assertCreditTopUpSession(session, userId);

    if (session.payment_status === "paid") {
      return fulfillCreditTopUp({
        userId: session.metadata!.userId!,
        packSlug: session.metadata!.packSlug ?? "",
        credits: Number.parseInt(session.metadata!.credits ?? "", 10),
        referenceId: session.id,
      });
    }

    if (attempt < 5) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  throw new Error("Payment not completed");
}
