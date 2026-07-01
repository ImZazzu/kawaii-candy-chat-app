import { prisma } from "@kawaii/db";
import { z } from "zod";

export const DEFAULT_PLATFORM_SETTINGS = {
  signupCreditBonus: 20,
  tipMin: 1,
  tipMax: 10000,
  defaultTemperature: 0.9,
  defaultMaxTokens: 1024,
  defaultTopP: 1.0,
  memoryExtractionModel: "openai/gpt-4o-mini",
  memoryEmbeddingModel: "openai/text-embedding-3-small",
  memoryRetrievalThreshold: 0.75,
  memoryRetrievalTopK: 5,
  memoryExtractionEnabled: true,
} as const;

export type PlatformSettingsValue = {
  signupCreditBonus: number;
  tipMin: number;
  tipMax: number;
  defaultTemperature: number;
  defaultMaxTokens: number;
  defaultTopP: number;
  memoryExtractionModel: string;
  memoryEmbeddingModel: string;
  memoryRetrievalThreshold: number;
  memoryRetrievalTopK: number;
  memoryExtractionEnabled: boolean;
};

const settingsSchema = z.object({
  signupCreditBonus: z.number().int().min(0).max(1_000_000),
  tipMin: z.number().int().min(1).max(100_000),
  tipMax: z.number().int().min(1).max(1_000_000),
  defaultTemperature: z.number().min(0).max(2),
  defaultMaxTokens: z.number().int().min(1).max(32_000),
  defaultTopP: z.number().min(0).max(1),
  memoryExtractionModel: z.string().min(1).max(200).optional(),
  memoryEmbeddingModel: z.string().min(1).max(200).optional(),
  memoryRetrievalThreshold: z.number().min(0).max(1).optional(),
  memoryRetrievalTopK: z.number().int().min(1).max(50).optional(),
  memoryExtractionEnabled: z.boolean().optional(),
});

export async function getPlatformSettings(): Promise<PlatformSettingsValue> {
  const row = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  if (!row) return { ...DEFAULT_PLATFORM_SETTINGS };
  const parsed = settingsSchema.parse(row.value);
  return { ...DEFAULT_PLATFORM_SETTINGS, ...parsed };
}

export async function updatePlatformSettings(raw: unknown) {
  const partial = settingsSchema.parse(raw);
  const current = await getPlatformSettings();
  const value = { ...current, ...partial };
  await prisma.platformSettings.upsert({
    where: { id: "default" },
    create: { id: "default", value },
    update: { value },
  });
  return value;
}

export async function ensurePlatformSettings() {
  const existing = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  if (!existing) {
    await prisma.platformSettings.create({
      data: { id: "default", value: DEFAULT_PLATFORM_SETTINGS },
    });
  }
}
