import { z } from "zod";
import * as repo from "./repository";
import { validatePlanSlug } from "@/lib/admin/subscriptions/service";
import { adjustCreditsAdmin } from "@/lib/credits/credit-service";
import { applyAdminMembership } from "@/lib/admin/users/membership";

const listUsersQuerySchema = z.object({
  q: z.string().optional(),
  role: z.string().optional(),
  plan: z.string().optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  sort: z.string().optional(),
});

const updateUserSchema = z.object({
  role: z.enum(["user", "admin"]).optional(),
  subscriptionTier: z.string().min(1).optional(),
  membershipDays: z.number().int().min(1).max(3650).optional(),
  credits: z.number().int().min(0).optional(),
  nsfwEnabled: z.boolean().optional(),
  forceVerifyEmail: z.boolean().optional(),
});

export function listUsers(params: unknown) {
  const parsed = listUsersQuerySchema.parse(params ?? {});
  return repo.listUsers(parsed);
}

export async function updateUser(id: string, raw: unknown) {
  const parsed = updateUserSchema.parse(raw);
  const data: {
    role?: string;
    subscriptionTier?: string;
    credits?: number;
    nsfwEnabled?: boolean;
    emailVerified?: Date | null;
  } = {};

  if (parsed.role !== undefined) data.role = parsed.role;
  if (parsed.subscriptionTier !== undefined || parsed.membershipDays !== undefined) {
    const existing = await repo.getUserById(id);
    if (!existing) throw new Error("User not found");
    const planSlug = parsed.subscriptionTier
      ? await validatePlanSlug(parsed.subscriptionTier)
      : existing.subscriptionTier;
    await applyAdminMembership(id, planSlug, parsed.membershipDays);
    data.subscriptionTier = planSlug;
  }
  if (parsed.nsfwEnabled !== undefined) data.nsfwEnabled = parsed.nsfwEnabled;
  if (parsed.forceVerifyEmail) data.emailVerified = new Date();

  if (parsed.credits !== undefined) {
    const balance = await adjustCreditsAdmin(id, parsed.credits, `admin:${id}:${Date.now()}`);
    data.credits = balance;
  }

  if (Object.keys(data).length === 0) {
    return repo.getUserById(id);
  }

  return repo.updateUser(id, data);
}

export const getUserDetail = repo.getUserDetail;
