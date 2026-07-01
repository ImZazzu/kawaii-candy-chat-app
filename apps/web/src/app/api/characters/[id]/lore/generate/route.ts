import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { generateLoreFromCharacter } from "@kawaii/core/characters/lore/ai-tools";
import { assertCharacterOwnedByUser } from "@kawaii/core/characters/lore/repository";
import { prisma } from "@kawaii/db";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    await assertCharacterOwnedByUser(id, userId);

    const character = await prisma.character.findUniqueOrThrow({ where: { id } });
    const entries = await generateLoreFromCharacter(character);
    return NextResponse.json({ entries });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
