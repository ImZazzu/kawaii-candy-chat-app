import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as providerConfigService from "@kawaii/core/admin/provider-config/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    await requireAdmin();
    const providers = await providerConfigService.listProviderConfigSummaries();
    return NextResponse.json({ providers });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    await providerConfigService.upsertProviderConfig("openrouter", body);
    const providers = await providerConfigService.listProviderConfigSummaries();
    return NextResponse.json({ success: true, providers });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const provider = new URL(req.url).searchParams.get("provider");
    if (!provider) {
      return NextResponse.json({ error: "provider query parameter is required" }, { status: 400 });
    }

    await providerConfigService.deleteProviderConfig(provider);
    const providers = await providerConfigService.listProviderConfigSummaries();
    return NextResponse.json({ success: true, providers });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
