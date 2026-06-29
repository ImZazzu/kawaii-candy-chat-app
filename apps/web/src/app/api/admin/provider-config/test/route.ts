import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDecryptedApiKey } from "@kawaii/core/admin/provider-config/service";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST() {
  try {
    await requireAdmin();
    const apiKey = (await getDecryptedApiKey("openrouter")) || process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "No OpenRouter API key configured" }, { status: 400 });
    }

    const res = await fetch("https://openrouter.ai/api/v1/auth/key", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "OpenRouter rejected the API key" }, { status: 502 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
