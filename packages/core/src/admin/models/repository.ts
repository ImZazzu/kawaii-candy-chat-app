import { prisma } from "@kawaii/db";
import { getAccessibleTierSlugs } from "../../subscriptions/plans";

export function listAllModels() {
  return prisma.aiModel.findMany({ orderBy: [{ sortOrder: "desc" }, { name: "asc" }] });
}

export async function listModelsForTier(userTier: string) {
  const allowed = await getAccessibleTierSlugs(userTier);
  return prisma.aiModel.findMany({
    where: { isActive: true, requiredTier: { in: allowed } },
    orderBy: [{ sortOrder: "desc" }, { name: "asc" }],
  });
}

export function createModel(data: {
  openRouterId: string;
  name: string;
  requiredTier: string;
  isActive?: boolean;
  sortOrder?: number;
}) {
  return prisma.aiModel.create({ data });
}

export function updateModel(
  id: string,
  data: Partial<{ name: string; requiredTier: string; isActive: boolean; sortOrder: number }>
) {
  return prisma.aiModel.update({ where: { id }, data });
}

export function deleteModel(id: string) {
  return prisma.aiModel.delete({ where: { id } });
}

export function getModelByOpenRouterId(openRouterId: string) {
  return prisma.aiModel.findUnique({ where: { openRouterId } });
}

export async function resolveModelForUser(userTier: string, preferredOpenRouterId?: string | null) {
  const allowed = await getAccessibleTierSlugs(userTier);

  if (preferredOpenRouterId) {
    const model = await getModelByOpenRouterId(preferredOpenRouterId);
    if (!model || !model.isActive) throw new Error("Selected model is not available");
    if (!allowed.includes(model.requiredTier)) throw new Error("Model requires a higher subscription plan");
    return model;
  }

  const models = await listModelsForTier(userTier);
  if (!models.length) throw new Error("No AI models configured. Ask an admin to add models.");
  return models[0];
}
