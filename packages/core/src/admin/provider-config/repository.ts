import { prisma } from "@kawaii/db";
import * as crypto from "../crypto";

export function getActiveProviderConfig(provider: string) {
  return prisma.aiProviderConfig.findFirst({
    where: { provider, isActive: true },
  });
}

export function listProviderConfigs() {
  return prisma.aiProviderConfig.findMany({
    orderBy: { provider: "asc" },
    select: {
      id: true,
      provider: true,
      baseUrl: true,
      isActive: true,
      updatedAt: true,
      apiKey: true,
    },
  });
}

export async function deleteProviderConfig(provider: string) {
  return prisma.aiProviderConfig.delete({
    where: { provider },
  });
}

export async function getDecryptedApiKey(provider: string): Promise<string | null> {
  const config = await getActiveProviderConfig(provider);
  if (!config) return null;
  return crypto.decrypt(config.apiKey);
}

export async function upsertProviderConfig(
  provider: string,
  data: { apiKey: string; baseUrl?: string; isActive?: boolean }
) {
  const encryptedKey = crypto.encrypt(data.apiKey);
  return prisma.aiProviderConfig.upsert({
    where: { provider },
    create: {
      provider,
      apiKey: encryptedKey,
      baseUrl: data.baseUrl ?? "https://openrouter.ai/api/v1",
      isActive: data.isActive ?? true,
    },
    update: {
      apiKey: encryptedKey,
      baseUrl: data.baseUrl ?? "https://openrouter.ai/api/v1",
      isActive: data.isActive ?? true,
    },
  });
}
