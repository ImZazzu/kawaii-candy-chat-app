import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@kawaii/db";
import { getDefaultPlanSlug } from "@kawaii/core/subscriptions/plans";
import { getPlatformSettings } from "@kawaii/core/admin/platform-settings/service";
import { grantCredits } from "@kawaii/core/credits/credit-service";
import { normalizeEmail } from "@kawaii/core/user/email";
import { getHandleValidationError, normalizeHandle } from "@kawaii/core/user/handle";
import { sendVerificationEmail } from "@kawaii/core/email/auth-emails";
import { isEmailAvailable, isHandleAvailable, isDisplayNameAvailable } from "@kawaii/core/user/profile";

const registerSchema = z.object({
  email: z
    .string()
    .email()
    .transform((value) => normalizeEmail(value)),
  password: z.string().min(8),
  name: z
    .string()
    .optional()
    .transform((value) => (value?.trim() ? value.trim() : undefined)),
  handle: z
    .string()
    .transform((value) => normalizeHandle(value))
    .refine((value) => !getHandleValidationError(value), "Invalid handle"),
  age: z.coerce.number().int().min(1).max(120),
  acceptedTerms: z.literal(true, {
    error: "You must agree to the Terms of Service and Privacy Policy",
  }),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const emailAvailable = await isEmailAvailable(parsed.data.email);
    if (!emailAvailable) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const handleAvailable = await isHandleAvailable(parsed.data.handle);
    if (!handleAvailable) {
      return NextResponse.json({ error: "This handle is already taken" }, { status: 409 });
    }

    if (parsed.data.name) {
      const nameAvailable = await isDisplayNameAvailable(parsed.data.name);
      if (!nameAvailable) {
        return NextResponse.json({ error: "This display name is already taken" }, { status: 409 });
      }
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const defaultTier = await getDefaultPlanSlug();
    const user = await prisma.user.create({
      data: {
        email: parsed.data.email,
        passwordHash,
        name: parsed.data.name,
        handle: parsed.data.handle,
        age: parsed.data.age,
        subscriptionTier: defaultTier,
      },
    });

    const settings = await getPlatformSettings();
    await grantCredits(
      user.id,
      settings.signupCreditBonus,
      "signup_bonus",
      user.id,
      "Welcome bonus"
    );

    const emailResult = await sendVerificationEmail(user.id, user.email);
    if (!emailResult.sent) {
      console.error("[register] verification email not sent:", emailResult.error ?? "unknown error");
    }

    return NextResponse.json({ id: user.id, email: user.email, handle: user.handle }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(", ") : "field";
      return NextResponse.json({ error: `This ${target} is already in use` }, { status: 409 });
    }
    if (process.env.NODE_ENV !== "production") {
      console.error("[register]", err);
    }
    return NextResponse.json({ error: "Registration failed. Check database connection." }, { status: 500 });
  }
}
