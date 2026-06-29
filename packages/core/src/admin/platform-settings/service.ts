import { prisma } from "@kawaii/db";
import { z } from "zod";

export const DEFAULT_PLATFORM_SETTINGS = {
  signupCreditBonus: 20,
  tipMin: 1,
  tipMax: 10000,
  defaultTemperature: 0.9,
  defaultMaxTokens: 1024,
  defaultTopP: 1.0,
} as const;

export type PlatformSettingsValue = {
  signupCreditBonus: number;
  tipMin: number;
  tipMax: number;
  defaultTemperature: number;
  defaultMaxTokens: number;
  defaultTopP: number;
};

const settingsSchema = z.object({
  signupCreditBonus: z.number().int().min(0).max(1_000_000),
  tipMin: z.number().int().min(1).max(100_000),
  tipMax: z.number().int().min(1).max(1_000_000),
  defaultTemperature: z.number().min(0).max(2),
  defaultMaxTokens: z.number().int().min(1).max(32_000),
  defaultTopP: z.number().min(0).max(1),
});

export async function getPlatformSettings(): Promise<PlatformSettingsValue> {
  const row = await prisma.platformSettings.findUnique({ where: { id: "default" } });
  if (!row) return { ...DEFAULT_PLATFORM_SETTINGS };
  return settingsSchema.parse(row.value);
}

export async function updatePlatformSettings(raw: unknown) {
  const value = settingsSchema.parse(raw);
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
