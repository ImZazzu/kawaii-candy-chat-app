import { prisma } from "@kawaii/db";
import { createEmbedding } from "../ai-gateway/openrouter-client";
import { getMemoryPlatformConfig } from "./config";

export async function upsertMemoryEmbedding(params: {
  conversationId: string;
  characterId?: string | null;
  sourceType: string;
  sourceId: string;
  content: string;
}) {
  const config = await getMemoryPlatformConfig();
  const embedding = await createEmbedding(config.memoryEmbeddingModel, params.content);

  await prisma.memoryEmbedding.deleteMany({
    where: {
      conversationId: params.conversationId,
      sourceType: params.sourceType,
      sourceId: params.sourceId,
    },
  });

  const row = await prisma.memoryEmbedding.create({
    data: {
      conversationId: params.conversationId,
      characterId: params.characterId ?? null,
      sourceType: params.sourceType,
      sourceId: params.sourceId,
      content: params.content,
    },
  });

  if (embedding && embedding.length > 0) {
    const vectorLiteral = `[${embedding.join(",")}]`;
    try {
      await prisma.$executeRawUnsafe(
        `UPDATE "memory_embeddings" SET "embedding" = $1::vector WHERE "id" = $2`,
        vectorLiteral,
        row.id
      );
    } catch {
      // pgvector may be unavailable — content-only fallback
    }
  }

  return row;
}

export async function embedMessagePair(
  conversationId: string,
  characterId: string,
  userContent: string,
  assistantContent: string,
  messageId: string
) {
  const content = `User: ${userContent}\nCharacter: ${assistantContent}`;
  return upsertMemoryEmbedding({
    conversationId,
    characterId,
    sourceType: "message",
    sourceId: messageId,
    content,
  });
}
