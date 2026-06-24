import { z } from "zod";
import { syncCreditPackToStripe } from "@/lib/billing/stripe-catalog";
import * as repo from "./repository";

const slugSchema = z
  .string()
  .min(1)
  .max(50)
  .regex(/^[a-z][a-z0-9-]*$/, "Slug must be lowercase letters, numbers, and hyphens");

const createPackSchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  credits: z.number().int().min(1).max(1_000_000),
  priceCents: z.number().int().min(1).max(1_000_000_00),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

const updatePackSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).nullable().optional(),
  credits: z.number().int().min(1).max(1_000_000).optional(),
  priceCents: z.number().int().min(1).max(1_000_000_00).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export const listCreditPacks = repo.listCreditPacks;

export async function createCreditPack(raw: unknown) {
  const data = createPackSchema.parse(raw);
  const existing = await repo.getCreditPackBySlug(data.slug);
  if (existing) throw new Error("A pack with this slug already exists");
  const pack = await repo.createCreditPack(data);
  return syncCreditPackToStripe(pack);
}

export async function updateCreditPack(id: string, raw: unknown) {
  const data = updatePackSchema.parse(raw);
  const updated = await repo.updateCreditPack(id, data);
  return syncCreditPackToStripe(updated);
}

export const deleteCreditPack = repo.deleteCreditPack;
