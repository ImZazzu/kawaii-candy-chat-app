import { NextResponse } from "next/server";
import { isValidEmailFormat, normalizeEmail } from "@kawaii/core/user/email";
import { isEmailAvailable } from "@kawaii/core/user/profile";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = normalizeEmail(searchParams.get("email") ?? "");

    if (!email) {
      return NextResponse.json({ available: false, error: "Email is required" });
    }
    if (!isValidEmailFormat(email)) {
      return NextResponse.json({ available: false, error: "Enter a valid email address" });
    }

    const available = await isEmailAvailable(email);
    return NextResponse.json({
      available,
      error: available ? null : "This email is already registered",
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[check-email]", err);
    }
    return NextResponse.json(
      { available: false, error: "Could not verify email availability" },
      { status: 500 }
    );
  }
}
