import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@kawaii/db";
import { authConfig } from "@/lib/auth.config";
import { canEnableNsfw } from "@kawaii/core/user/content-preferences";
import { normalizeEmail } from "@kawaii/core/user/email";

const credentialsSchema = z.object({
  email: z
    .string()
    .email()
    .transform((value) => normalizeEmail(value)),
  password: z.string().min(8),
});

import type { Session } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: string | null;
    handle?: string | null;
    isEmailVerified?: boolean;
    canEnableNsfw?: boolean;
    nsfwEnabled?: boolean;
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      handle?: string | null;
      image?: string | null;
      role?: string | null;
      isEmailVerified?: boolean;
      canEnableNsfw?: boolean;
      nsfwEnabled?: boolean;
    };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt(params) {
      const token = authConfig.callbacks.jwt(params);
      if (token.sub && !token.handle) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { handle: true },
        });
        if (dbUser?.handle) token.handle = dbUser.handle;
      }
      return token;
    },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findFirst({
          where: { email: { equals: parsed.data.email, mode: "insensitive" } },
        });
        if (!user) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          handle: user.handle,
          role: user.role,
          isEmailVerified: Boolean(user.emailVerified),
          canEnableNsfw: canEnableNsfw(user.age),
          nsfwEnabled: user.nsfwEnabled,
        };
      },
    }),
  ],
});

export async function requireSession(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session.user.id;
}

export async function requireAdmin(): Promise<void> {
  const session = await auth();
  if (!isAdminSession(session)) {
    throw new Error("Forbidden");
  }
}

type AuthSession = Session | null;

export function isAdminSession(session: AuthSession): boolean {
  if (!session?.user) return false;
  const adminEmails = process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim()) ?? [];
  return (
    session.user.role === "admin" ||
    Boolean(session.user.email && adminEmails.includes(session.user.email))
  );
}
