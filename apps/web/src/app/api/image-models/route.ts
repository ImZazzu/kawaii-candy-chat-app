import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listImageModelsForTier } from "@kawaii/core/admin/models/service";
import { getBalance } from "@kawaii/core/credits/credit-service";
import { normalizeUserTier } from "@kawaii/core/subscriptions/plans";
import { handleServiceError } from "@kawaii/core/validation";
import { prisma } from "@kawaii/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });
    const tier = await normalizeUserTier(user.subscriptionTier);
    const [models, balance] = await Promise.all([
      listImageModelsForTier(tier),
      getBalance(session.user.id),
    ]);

    return NextResponse.json({
      models: models.map((model) => ({
        id: model.id,
        openRouterId: model.openRouterId,
        name: model.name,
        requiredTier: model.requiredTier,
        creditCost: model.creditCost,
      })),
      balance,
    });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
