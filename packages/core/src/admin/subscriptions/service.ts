import { z } from "zod";
import { prisma } from "@kawaii/db";
import { syncPlanToStripe } from "../../billing/stripe-catalog";
import * as repo from "./repository";
import { getActivePlanSlugs } from "../../subscriptions/plans";
import { MAX_CONTEXT_TOKENS_CAP } from "../../chat/token-estimator";

const slugSchema = z
  .string()
  .min(1)
  .max(50)
  .regex(/^[a-z][a-z0-9-]*$/, "Slug must be lowercase letters, numbers, and hyphens");

const featureBulletsSchema = z.array(z.string().min(1).max(200)).max(10).optional();

const tokenBudgetSchema = z.number().int().min(1).max(MAX_CONTEXT_TOKENS_CAP);

const extractionLevelSchema = z.enum(["none", "basic", "standard", "advanced"]);

const memoryDepthFieldsSchema = {
  memoryBudgetTokens: tokenBudgetSchema.optional(),
  recentMessageTokenBudget: tokenBudgetSchema.optional(),
  summaryTokenBudget: tokenBudgetSchema.optional(),
  lorebookTokenBudget: tokenBudgetSchema.optional(),
  retrievedMemoryTokenBudget: tokenBudgetSchema.optional(),
  pinnedMemoryTokenBudget: tokenBudgetSchema.optional(),
  currentContextTokenBudget: tokenBudgetSchema.optional(),
  maxLorebookEntriesInjected: z.number().int().min(0).max(100).optional(),
  maxRetrievedMemories: z.number().int().min(0).max(100).optional(),
  maxPinnedMemoriesStored: z.number().int().min(0).max(10_000).optional(),
  maxPinnedMemoriesInjected: z.number().int().min(0).max(10_000).optional(),
  autoMemoryExtractionLevel: extractionLevelSchema.optional(),
  memoryDepthName: z.string().max(100).nullable().optional(),
  memoryDepthDescription: z.string().max(500).nullable().optional(),
};

const createPlanSchema = z.object({
  slug: slugSchema,
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  level: z.number().int().min(0).max(100),
  priceCents: z.number().int().min(0).nullable().optional(),
  billingInterval: z.enum(["month", "year"]).nullable().optional(),
  stripeProductId: z.string().max(200).nullable().optional(),
  stripePriceId: z.string().max(200).nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  maxContextTokens: tokenBudgetSchema.optional(),
  maxMessagesPerDay: z.number().int().min(0).max(1_000_000).optional(),
  featureBullets: featureBulletsSchema,
  creditsIncluded: z.number().int().min(0).max(1_000_000).optional(),
  ...memoryDepthFieldsSchema,
});

const updatePlanSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).nullable().optional(),
  level: z.number().int().min(0).max(100).optional(),
  priceCents: z.number().int().min(0).nullable().optional(),
  billingInterval: z.enum(["month", "year"]).nullable().optional(),
  stripeProductId: z.string().max(200).nullable().optional(),
  stripePriceId: z.string().max(200).nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  maxContextTokens: tokenBudgetSchema.optional(),
  maxMessagesPerDay: z.number().int().min(0).max(1_000_000).optional(),
  featureBullets: featureBulletsSchema,
  creditsIncluded: z.number().int().min(0).max(1_000_000).optional(),
  ...memoryDepthFieldsSchema,
});

function syncLegacyContextTokens<T extends { memoryBudgetTokens?: number; maxContextTokens?: number }>(
  data: T
): T {
  if (data.memoryBudgetTokens !== undefined) {
    return { ...data, maxContextTokens: data.memoryBudgetTokens };
  }
  if (data.maxContextTokens !== undefined && data.memoryBudgetTokens === undefined) {
    return { ...data, memoryBudgetTokens: data.maxContextTokens };
  }
  return data;
}

export async function createPlan(raw: unknown) {
  const data = syncLegacyContextTokens(createPlanSchema.parse(raw));
  const existing = await repo.getPlanBySlug(data.slug);
  if (existing) throw new Error("A plan with this slug already exists");
  const plan = await repo.createPlan(data);
  return syncPlanToStripe(plan);
}

export async function updatePlan(id: string, raw: unknown) {
  const data = syncLegacyContextTokens(updatePlanSchema.parse(raw));
  const plan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { id } });
  if (plan.isDefault && data.isActive === false) {
    throw new Error("The default plan must stay active");
  }
  const updated = await repo.updatePlan(id, data);
  return syncPlanToStripe(updated);
}

export async function resyncPlanToStripe(id: string) {
  const plan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { id } });
  if (!plan.priceCents || plan.priceCents <= 0) {
    throw new Error("Only paid plans are synced to Stripe");
  }
  if (!plan.billingInterval) {
    throw new Error("Set a billing interval (month or year) before syncing to Stripe");
  }
  return syncPlanToStripe(plan);
}

export const setDefaultPlan = repo.setDefaultPlan;
export const deletePlan = repo.deletePlan;
export const listPlansWithCounts = repo.listPlansWithCounts;

export async function validatePlanSlug(slug: string) {
  const slugs = await getActivePlanSlugs();
  if (!slugs.includes(slug)) throw new Error("Invalid subscription plan");
  return slug;
}
