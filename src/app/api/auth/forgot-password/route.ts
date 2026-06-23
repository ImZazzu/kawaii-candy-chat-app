import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeEmail } from "@/lib/user/email";
import { getUserByEmail } from "@/lib/user/profile";
import { sendPasswordResetEmail } from "@/lib/email/auth-emails";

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
      void sendPasswordResetEmail(user.id, user.email).catch((err) => {
        console.error("[forgot-password] email failed:", err);
      });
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
