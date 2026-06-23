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
        token.isEmailVerified = user.isEmailVerified ?? false;
      }
      if (trigger === "update") {
        if (session?.name) token.name = session.name;
        if (session?.isEmailVerified === true) token.isEmailVerified = true;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      if (token.role) session.user.role = token.role as string;
      if (token.name) session.user.name = token.name as string;
      session.user.isEmailVerified = Boolean(token.isEmailVerified);
      return session;
    },
  },
} satisfies NextAuthConfig;
