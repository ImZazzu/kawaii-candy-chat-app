import { z } from "zod";
import * as repo from "./repository";
import { validatePlanSlug } from "../subscriptions/service";
import { resolveContextWindowFromOpenRouter } from "./context-window";

const modelKindSchema = z.enum(["chat", "image"]);

const createModelSchema = z.object({
  openRouterId: z.string().min(1).max(200),
  name: z.string().min(1).max(100),
  modelKind: modelKindSchema.optional(),
  requiredTier: z.string().min(1),
  creditCost: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const updateModelSchema = createModelSchema.partial().omit({ openRouterId: true });

export const listAllModels = repo.listAllModels;
export const listModelsForTier = repo.listModelsForTier;
export const listImageModelsForTier = repo.listImageModelsForTier;
export const resolveModelForUser = repo.resolveModelForUser;
export const resolveImageModelForUser = repo.resolveImageModelForUser;

export {
  ensureModelContextWindow,
  syncAllChatModelContextWindows,
  syncModelContextWindow,
} from "./context-window";

async function resolveContextWindowForCreate(
  openRouterId: string,
  modelKind: "chat" | "image" | undefined
): Promise<number | null> {
  if (modelKind === "image") {
    return null;
  }

  try {
    return await resolveContextWindowFromOpenRouter(openRouterId);
  } catch {
    return null;
  }
}

export async function createModel(raw: unknown) {
  const parsed = createModelSchema.parse(raw);
  const requiredTier = await validatePlanSlug(parsed.requiredTier);
  const contextWindowTokens = await resolveContextWindowForCreate(
    parsed.openRouterId,
    parsed.modelKind
  );

  return repo.createModel({
    ...parsed,
    requiredTier,
    contextWindowTokens,
  });
}

export async function updateModel(id: string, raw: unknown) {
  const parsed = updateModelSchema.parse(raw);
  const data = { ...parsed };
  if (parsed.requiredTier) {
    data.requiredTier = await validatePlanSlug(parsed.requiredTier);
  }
  return repo.updateModel(id, data);
}

export const deleteModel = repo.deleteModel;
