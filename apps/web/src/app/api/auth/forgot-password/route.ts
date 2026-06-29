import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeEmail } from "@kawaii/core/user/email";
import { getUserByEmail } from "@kawaii/core/user/profile";
import { sendPasswordResetEmail } from "@kawaii/core/email/auth-emails";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email()
    .transform((value) => normalizeEmail(value)),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    const user = await getUserByEmail(parsed.data.email);
    if (user) {
      const result = await sendPasswordResetEmail(user.id, user.email);
      if (!result.sent) {
        console.error("[forgot-password] email not sent:", result.error ?? "unknown error");
      }
    }

    return NextResponse.json({
      message: "If an account exists for that email, a reset link has been sent.",
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[forgot-password]", err);
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
