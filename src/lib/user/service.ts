import bcrypt from "bcryptjs";
import { z } from "zod";
import { sendPasswordChangedEmail } from "@/lib/email/auth-emails";
import { canEnableNsfw } from "@/lib/user/content-preferences";
import { isDisplayNameAvailable } from "@/lib/user/profile";
import * as repo from "./repository";

const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(50),
});

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

const updateContentPreferencesSchema = z.object({
  nsfwEnabled: z.boolean(),
});

export const getUser = repo.getUserById;

export async function updateProfile(userId: string, raw: unknown) {
  const { name } = updateProfileSchema.parse(raw);
  const available = await isDisplayNameAvailable(name, userId);
  if (!available) {
    throw new Error("This display name is already taken");
  }
  return repo.updateUserProfile(userId, { name });
}

export async function updateContentPreferences(userId: string, raw: unknown) {
  const { nsfwEnabled } = updateContentPreferencesSchema.parse(raw);
  const user = await repo.getUserById(userId);
  if (!user) throw new Error("User not found");

  if (nsfwEnabled && !canEnableNsfw(user.age)) {
    throw new Error("You must be 18 or older to enable NSFW content");
  }

  const updated = await repo.updateUserContentPreferences(userId, nsfwEnabled);
  return {
    nsfwEnabled: updated.nsfwEnabled,
    canEnableNsfw: canEnableNsfw(updated.age),
  };
}

export async function changePassword(userId: string, raw: unknown) {
  const { currentPassword, newPassword } = changePasswordSchema.parse(raw);
  const user = await repo.getUserPasswordHash(userId);
  if (!user) throw new Error("User not found");

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new Error("Current password is incorrect");

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await repo.updateUserPassword(userId, passwordHash);

  const profile = await repo.getUserById(userId);
  if (profile?.email) {
    void sendPasswordChangedEmail(profile.email).catch((err) => {
      console.error("[change-password] notification email failed:", err);
    });
  }

  return { success: true };
}
