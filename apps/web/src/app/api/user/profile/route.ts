import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { updateProfile } from "@kawaii/core/user/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function PATCH(req: Request) {
  try {
    const userId = await requireSession();
    const body = await req.json();
    const user = await updateProfile(userId, body);
    return NextResponse.json(user);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
