import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { generateLoreFromCharacter } from "@kawaii/core/characters/lore/ai-tools";
import { handleServiceError } from "@kawaii/core/validation";

export async function POST(req: Request) {
  try {
    await requireSession();
    const body = await req.json();
    const entries = await generateLoreFromCharacter({
      name: body.name ?? "",
      description: body.description,
      systemPrompt: body.systemPrompt ?? "",
      startingSituation: body.startingSituation,
      rules: body.rules,
    });
    return NextResponse.json({ entries });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
