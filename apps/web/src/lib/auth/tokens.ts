import { createHash, randomBytes } from "crypto";
import { prisma } from "@kawaii/db";

export const AUTH_TOKEN_TYPES = {
  EMAIL_VERIFY: "email_verify",
  PASSWORD_RESET: "password_reset",
} as const;

export type AuthTokenType = (typeof AUTH_TOKEN_TYPES)[keyof typeof AUTH_TOKEN_TYPES];

const TOKEN_EXPIRY_MS: Record<AuthTokenType, number> = {
  [AUTH_TOKEN_TYPES.EMAIL_VERIFY]: 24 * 60 * 60 * 1000,
  [AUTH_TOKEN_TYPES.PASSWORD_RESET]: 60 * 60 * 1000,
};

const RATE_LIMIT_MS = 60 * 1000;

export function generateAuthToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashAuthToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAuthToken(userId: string, type: AuthTokenType): Promise<string> {
  const rawToken = generateAuthToken();
  const tokenHash = hashAuthToken(rawToken);
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MS[type]);

  await prisma.$transaction([
    prisma.authToken.deleteMany({ where: { userId, type } }),
    prisma.authToken.create({
      data: { userId, type, tokenHash, expiresAt },
    }),
  ]);

  return rawToken;
}

export async function consumeAuthToken(
  rawToken: string,
  type: AuthTokenType
): Promise<{ userId: string } | null> {
  const tokenHash = hashAuthToken(rawToken);
  const record = await prisma.authToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, type: true, expiresAt: true },
  });

  if (!record || record.type !== type || record.expiresAt < new Date()) {
    return null;
  }

  await prisma.authToken.delete({ where: { id: record.id } });
  return { userId: record.userId };
}

export async function isAuthTokenRateLimited(userId: string, type: AuthTokenType): Promise<boolean> {
  const latest = await prisma.authToken.findFirst({
    where: { userId, type },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (!latest) return false;
  return Date.now() - latest.createdAt.getTime() < RATE_LIMIT_MS;
}
