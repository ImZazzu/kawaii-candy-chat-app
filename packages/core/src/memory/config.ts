import { prisma } from "@kawaii/db";

export interface MemoryPlatformConfig {
  memoryExtractionModel: string;
  memoryEmbeddingModel: string;
  memoryRetrievalThreshold: number;
  memoryRetrievalTopK: number;
  memoryExtractionEnabled: boolean;
}

export const DEFAULT_MEMORY_CONFIG: MemoryPlatformConfig = {
  memoryExtractionModel: "openai/gpt-4o-mini",
  memoryEmbeddingModel: "openai/text-embedding-3-small",
  memoryRetrievalThreshold: 0.75,
  memoryRetrievalTopK: 5,
  memoryExtractionEnabled: true,
};

export async function getMemoryPlatformConfig(): Promise<MemoryPlatformConfig> {
  const row = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  const value = (row?.value ?? {}) as Record<string, unknown>;

  return {
    memoryExtractionModel:
      typeof value.memoryExtractionModel === "string"
        ? value.memoryExtractionModel
        : DEFAULT_MEMORY_CONFIG.memoryExtractionModel,
    memoryEmbeddingModel:
      typeof value.memoryEmbeddingModel === "string"
        ? value.memoryEmbeddingModel
        : DEFAULT_MEMORY_CONFIG.memoryEmbeddingModel,
    memoryRetrievalThreshold:
      typeof value.memoryRetrievalThreshold === "number"
        ? value.memoryRetrievalThreshold
        : DEFAULT_MEMORY_CONFIG.memoryRetrievalThreshold,
    memoryRetrievalTopK:
      typeof value.memoryRetrievalTopK === "number"
        ? value.memoryRetrievalTopK
        : DEFAULT_MEMORY_CONFIG.memoryRetrievalTopK,
    memoryExtractionEnabled:
      typeof value.memoryExtractionEnabled === "boolean"
        ? value.memoryExtractionEnabled
        : DEFAULT_MEMORY_CONFIG.memoryExtractionEnabled,
  };
}
