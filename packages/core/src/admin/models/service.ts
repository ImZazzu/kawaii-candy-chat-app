import { z } from "zod";
import * as repo from "./repository";
import { validatePlanSlug } from "../subscriptions/service";
import { MAX_CONTEXT_TOKENS_CAP } from "../../chat/token-estimator";

const modelKindSchema = z.enum(["chat", "image"]);

const contextWindowSchema = z.number().int().min(1).max(MAX_CONTEXT_TOKENS_CAP).nullable().optional();

const createModelSchema = z.object({
  openRouterId: z.string().min(1).max(200),
  name: z.string().min(1).max(100),
  modelKind: modelKindSchema.optional(),
  requiredTier: z.string().min(1),
  creditCost: z.number().int().min(0).optional(),
  contextWindowTokens: contextWindowSchema,
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const updateModelSchema = createModelSchema.partial().omit({ openRouterId: true });

export const listAllModels = repo.listAllModels;
export const listModelsForTier = repo.listModelsForTier;
export const listImageModelsForTier = repo.listImageModelsForTier;
export const resolveModelForUser = repo.resolveModelForUser;
export const resolveImageModelForUser = repo.resolveImageModelForUser;

export async function createModel(raw: unknown) {
  const parsed = createModelSchema.parse(raw);
  const requiredTier = await validatePlanSlug(parsed.requiredTier);
  return repo.createModel({ ...parsed, requiredTier });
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
