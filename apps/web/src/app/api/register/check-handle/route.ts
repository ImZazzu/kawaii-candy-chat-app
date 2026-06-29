import { NextResponse } from "next/server";
import { getHandleValidationError, normalizeHandle } from "@kawaii/core/user/handle";
import { isHandleAvailable } from "@kawaii/core/user/profile";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const raw = searchParams.get("handle") ?? "";
    const handle = normalizeHandle(raw);

    const validationError = getHandleValidationError(handle);
    if (validationError) {
      return NextResponse.json({ available: false, error: validationError });
    }

    const available = await isHandleAvailable(handle);
    return NextResponse.json({
      available,
      error: available ? null : "This handle is already taken",
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[check-handle]", err);
    }
    return NextResponse.json(
      { available: false, error: "Could not verify handle availability" },
      { status: 500 }
    );
  }
}
