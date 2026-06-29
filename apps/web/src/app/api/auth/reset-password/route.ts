import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { AUTH_TOKEN_TYPES, consumeAuthToken } from "@kawaii/core/auth/tokens";
import { sendPasswordChangedEmail } from "@kawaii/core/email/auth-emails";
import { prisma } from "@kawaii/db";

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
  confirmPassword: z.string().min(8),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const result = await consumeAuthToken(parsed.data.token, AUTH_TOKEN_TYPES.PASSWORD_RESET);
    if (!result) {
      return NextResponse.json({ error: "Invalid or expired reset link" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.update({
      where: { id: result.userId },
      data: { passwordHash },
      select: { email: true },
    });

    void sendPasswordChangedEmail(user.email).catch((err) => {
      console.error("[reset-password] notification email failed:", err);
    });

    return NextResponse.json({ message: "Password updated successfully" });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[reset-password]", err);
    }
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}
