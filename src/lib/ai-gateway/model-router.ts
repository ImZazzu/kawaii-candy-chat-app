import { InferenceRequest, ModelRoute, SubscriptionTier } from "./types";
import { resolveModelForUser } from "@/lib/admin/models/repository";

export async function selectModel(request: InferenceRequest): Promise<ModelRoute> {
  const model = await resolveModelForUser(request.tier, request.modelId);
  return {
    provider: "openrouter",
    modelId: model.openRouterId,
    tier: model.requiredTier,
  };
}

export function getCostPerToken(modelId: string): number {
  if (modelId.includes("claude")) return 0.000003;
  if (modelId.includes("gpt-4o-mini")) return 0.00000015;
  if (modelId.includes("gpt-4o")) return 0.0000025;
  return 0.00000015;
}
