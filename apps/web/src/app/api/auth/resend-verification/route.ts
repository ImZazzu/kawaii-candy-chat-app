import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { sendVerificationEmail } from "@kawaii/core/email/auth-emails";
import { prisma } from "@kawaii/db";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, emailVerified: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.emailVerified) {
      return NextResponse.json({ message: "Email already verified" });
    }

    const result = await sendVerificationEmail(user.id, user.email);
    if (!result.sent) {
      return NextResponse.json(
        { error: result.error ?? "Could not send verification email. Try again in a minute." },
        { status: 429 }
      );
    }

    return NextResponse.json({ message: "Verification email sent" });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[resend-verification]", err);
    }
    return NextResponse.json({ error: "Failed to send verification email" }, { status: 500 });
  }
}
