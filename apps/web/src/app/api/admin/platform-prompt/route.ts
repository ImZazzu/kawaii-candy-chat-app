import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import * as platformPromptService from "@kawaii/core/admin/platform-prompt/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function GET() {
  try {
    await requireAdmin();
    const config = await platformPromptService.getConfig();
    return NextResponse.json(config);
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const config = await platformPromptService.updateConfig(body);
    return NextResponse.json({
      corePrompt: config.corePrompt,
      sfwGuardrailPrompt: config.sfwGuardrailPrompt,
      updatedAt: config.updatedAt,
      isDefault: false,
      isSfwDefault: false,
    });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
