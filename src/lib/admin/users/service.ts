import { z } from "zod";
import * as repo from "./repository";
import { validatePlanSlug } from "@/lib/admin/subscriptions/service";

const updateUserSchema = z.object({
  role: z.enum(["user", "admin"]).optional(),
  subscriptionTier: z.string().min(1).optional(),
  credits: z.number().int().min(0).optional(),
});

export const listUsers = repo.listUsers;

export async function updateUser(id: string, raw: unknown) {
  const parsed = updateUserSchema.parse(raw);
  const data = { ...parsed };
  if (parsed.subscriptionTier) {
    data.subscriptionTier = await validatePlanSlug(parsed.subscriptionTier);
  }
  return repo.updateUser(id, data);
}
