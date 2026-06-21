import { z } from "zod";
import * as repo from "./repository";
import { validatePlanSlug } from "@/lib/admin/subscriptions/service";

const createModelSchema = z.object({
  openRouterId: z.string().min(1).max(200),
  name: z.string().min(1).max(100),
  requiredTier: z.string().min(1),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const updateModelSchema = createModelSchema.partial().omit({ openRouterId: true });

export const listAllModels = repo.listAllModels;
export const listModelsForTier = repo.listModelsForTier;
export const resolveModelForUser = repo.resolveModelForUser;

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
