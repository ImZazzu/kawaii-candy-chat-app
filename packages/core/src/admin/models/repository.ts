import { prisma } from "@kawaii/db";
import type { AiModelKind } from "@prisma/client";
import { getAccessibleTierSlugs } from "../../subscriptions/plans";

export function listAllModels() {
  return prisma.aiModel.findMany({ orderBy: [{ sortOrder: "desc" }, { name: "asc" }] });
}

async function listModelsForTierAndKind(userTier: string, modelKind: AiModelKind) {
  const allowed = await getAccessibleTierSlugs(userTier);
  return prisma.aiModel.findMany({
    where: { isActive: true, modelKind, requiredTier: { in: allowed } },
    orderBy: [{ sortOrder: "desc" }, { name: "asc" }],
  });
}

export function listModelsForTier(userTier: string) {
  return listModelsForTierAndKind(userTier, "chat");
}

export function listImageModelsForTier(userTier: string) {
  return listModelsForTierAndKind(userTier, "image");
}

export function createModel(data: {
  openRouterId: string;
  name: string;
  modelKind?: AiModelKind;
  requiredTier: string;
  creditCost?: number;
  contextWindowTokens?: number | null;
  isActive?: boolean;
  sortOrder?: number;
}) {
  return prisma.aiModel.create({ data });
}

export function updateModel(
  id: string,
  data: Partial<{
    name: string;
    modelKind: AiModelKind;
    requiredTier: string;
    creditCost: number;
    contextWindowTokens: number | null;
    isActive: boolean;
    sortOrder: number;
  }>
) {
  return prisma.aiModel.update({ where: { id }, data });
}

export function deleteModel(id: string) {
  return prisma.aiModel.delete({ where: { id } });
}

export function getModelByOpenRouterId(openRouterId: string) {
  return prisma.aiModel.findUnique({ where: { openRouterId } });
}

export function getModelById(id: string) {
  return prisma.aiModel.findUnique({ where: { id } });
}

async function resolveModelForUserByKind(
  userTier: string,
  modelKind: AiModelKind,
  preferredOpenRouterId?: string | null
) {
  const allowed = await getAccessibleTierSlugs(userTier);

  if (preferredOpenRouterId) {
    const model = await getModelByOpenRouterId(preferredOpenRouterId);
    if (
      model &&
      model.isActive &&
      model.modelKind === modelKind &&
      allowed.includes(model.requiredTier)
    ) {
      return model;
    }
  }

  const models = await listModelsForTierAndKind(userTier, modelKind);
  if (!models.length) {
    throw new Error(
      modelKind === "chat"
        ? "No AI models configured. Ask an admin to add models."
        : "No image generation models configured. Ask an admin to add image models."
    );
  }
  return models[0];
}

export async function resolveModelForUser(userTier: string, preferredOpenRouterId?: string | null) {
  return resolveModelForUserByKind(userTier, "chat", preferredOpenRouterId);
}

export async function resolveImageModelForUser(
  userTier: string,
  preferredOpenRouterId?: string | null
) {
  return resolveModelForUserByKind(userTier, "image", preferredOpenRouterId);
}
