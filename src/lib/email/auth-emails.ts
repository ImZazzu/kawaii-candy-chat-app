import { getAppUrl } from "@/lib/billing/app-url";
import { BRAND_NAME } from "@/lib/brand";
import { sendEmail } from "@/lib/email/send";
import {
  passwordChangedTemplate,
  resetPasswordTemplate,
  verifyEmailTemplate,
} from "@/lib/email/templates";
import {
  AUTH_TOKEN_TYPES,
  consumeAuthToken,
  createAuthToken,
  isAuthTokenRateLimited,
} from "@/lib/auth/tokens";
import { prisma } from "@/lib/db";

export async function sendVerificationEmail(userId: string, email: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { emailVerified: true },
  });
  if (!user || user.emailVerified) return false;

  if (await isAuthTokenRateLimited(userId, AUTH_TOKEN_TYPES.EMAIL_VERIFY)) {
    return false;
  }

  const token = await createAuthToken(userId, AUTH_TOKEN_TYPES.EMAIL_VERIFY);
  const verifyUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(token)}`;

  return sendEmail({
    to: email,
    subject: `Verify your ${BRAND_NAME} email`,
    html: verifyEmailTemplate(verifyUrl),
  });
}

export async function sendPasswordResetEmail(userId: string, email: string): Promise<boolean> {
  if (await isAuthTokenRateLimited(userId, AUTH_TOKEN_TYPES.PASSWORD_RESET)) {
    return false;
  }

  const token = await createAuthToken(userId, AUTH_TOKEN_TYPES.PASSWORD_RESET);
  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`;

  return sendEmail({
    to: email,
    subject: `Reset your ${BRAND_NAME} password`,
    html: resetPasswordTemplate(resetUrl),
  });
}

export async function sendPasswordChangedEmail(email: string): Promise<boolean> {
  return sendEmail({
    to: email,
    subject: `Your ${BRAND_NAME} password was changed`,
    html: passwordChangedTemplate(),
  });
}

export async function verifyEmailWithToken(rawToken: string): Promise<"success" | "invalid"> {
  const result = await consumeAuthToken(rawToken, AUTH_TOKEN_TYPES.EMAIL_VERIFY);
  if (!result) return "invalid";

  await prisma.user.update({
    where: { id: result.userId },
    data: { emailVerified: new Date() },
  });

  return "success";
}
