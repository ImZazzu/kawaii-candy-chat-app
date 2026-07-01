import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import {
  assertCharacterOwnedByUser,
  getLoreEntriesForCharacter,
  replaceLoreEntries,
} from "@kawaii/core/characters/lore/repository";
import { upsertLoreEntriesSchema } from "@kawaii/core/characters/lore/schema";
import { extractLoreFromConversation } from "@kawaii/core/characters/lore/ai-tools";
import { prisma } from "@kawaii/db";
import { handleServiceError, idParamSchema } from "@kawaii/core/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    await assertCharacterOwnedByUser(id, userId);
    const entries = await getLoreEntriesForCharacter(id);
    return NextResponse.json({ entries });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    await assertCharacterOwnedByUser(id, userId);
    const body = await req.json();
    const { entries } = upsertLoreEntriesSchema.parse(body);
    const saved = await replaceLoreEntries(id, entries);
    return NextResponse.json({ entries: saved });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireSession();
    const { id } = await params;
    idParamSchema.parse(id);
    await assertCharacterOwnedByUser(id, userId);
    const body = await req.json();
    const conversationId = body.conversationId as string | undefined;

    let messages: { role: string; content: string }[] = [];
    if (conversationId) {
      const conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, userId },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });
      if (!conversation) throw new Error("Conversation not found");
      messages = conversation.messages;
    }

    const suggestions = await extractLoreFromConversation(messages);
    return NextResponse.json({ suggestions });
  } catch (err) {
    const { error, status } = handleServiceError(err);
    return NextResponse.json({ error }, { status });
  }
}
