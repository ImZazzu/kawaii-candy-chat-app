import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listModelsForTier } from "@/lib/admin/models/service";
import { normalizeUserTier } from "@/lib/subscriptions/plans";
import { handleServiceError } from "@/lib/validation";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await import("@/lib/db").then((m) =>
      m.prisma.user.findUniqueOrThrow({ where: { id: session.user.id } })
    );

    const tier = await normalizeUserTier(user.subscriptionTier);
    const models = await listModelsForTier(tier);
    return NextResponse.json(models);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
