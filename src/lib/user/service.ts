import bcrypt from "bcryptjs";
import { z } from "zod";
import { sendPasswordChangedEmail } from "@/lib/email/auth-emails";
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

export const getUser = repo.getUserById;

export async function updateProfile(userId: string, raw: unknown) {
  const { name } = updateProfileSchema.parse(raw);
  return repo.updateUserProfile(userId, { name });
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
