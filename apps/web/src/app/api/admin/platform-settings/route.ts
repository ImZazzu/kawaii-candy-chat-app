import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPlatformSettings, updatePlatformSettings } from "@kawaii/core/admin/platform-settings/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    await requireAdmin();
    const settings = await getPlatformSettings();
    return NextResponse.json(settings);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const settings = await updatePlatformSettings(body);
    return NextResponse.json(settings);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
