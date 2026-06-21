import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as providerConfigService from "@/lib/admin/provider-config/service";
import { handleServiceError } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    await providerConfigService.upsertProviderConfig("openrouter", body);
    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
