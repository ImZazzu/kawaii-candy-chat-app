import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = user.role;
        token.name = user.name;
        token.handle = user.handle;
        token.isEmailVerified = user.isEmailVerified ?? false;
        token.canEnableNsfw = user.canEnableNsfw ?? false;
        token.nsfwEnabled = user.nsfwEnabled ?? false;
      }
      if (trigger === "update") {
        if (session?.name) token.name = session.name;
        if (session?.isEmailVerified === true) token.isEmailVerified = true;
        if (typeof session?.nsfwEnabled === "boolean") token.nsfwEnabled = session.nsfwEnabled;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      if (token.role) session.user.role = token.role as string;
      if (token.name) session.user.name = token.name as string;
      if (token.handle) session.user.handle = token.handle as string;
      session.user.isEmailVerified = Boolean(token.isEmailVerified);
      session.user.canEnableNsfw = Boolean(token.canEnableNsfw);
      session.user.nsfwEnabled = Boolean(token.nsfwEnabled);
      return session;
    },
  },
} satisfies NextAuthConfig;
