import { prisma } from "@kawaii/db";
import { createEmbedding } from "../ai-gateway/openrouter-client";
import { getMemoryPlatformConfig } from "./config";
import type { RetrievedMemoryChunk } from "./types";
import { MEMORY_LIMITS } from "./types";

interface RawRetrievalRow {
  id: string;
  content: string;
  sourceType: string;
  sourceId: string;
  similarity: number;
}

/** Semantic memory retrieval — vector/meaning-based recall for prompt injection. */
export async function retrieveRelevantMemories(
  conversationId: string,
  query: string,
  maxResults?: number
): Promise<RetrievedMemoryChunk[]> {
  const config = await getMemoryPlatformConfig();
  const topK = maxResults ?? config.memoryRetrievalTopK ?? MEMORY_LIMITS.maxRetrievalTopK;
  const embedding = await createEmbedding(config.memoryEmbeddingModel, query);

  if (!embedding || embedding.length === 0) {
    return keywordFallback(conversationId, query, topK);
  }

  const vectorLiteral = `[${embedding.join(",")}]`;
  const threshold = config.memoryRetrievalThreshold ?? MEMORY_LIMITS.minRetrievalSimilarity;

  try {
    const rows = await prisma.$queryRawUnsafe<RawRetrievalRow[]>(
      `SELECT "id", "content", "sourceType", "sourceId",
              1 - ("embedding" <=> $1::vector) AS similarity
       FROM "memory_embeddings"
       WHERE "conversationId" = $2
         AND "embedding" IS NOT NULL
         AND 1 - ("embedding" <=> $1::vector) >= $3
       ORDER BY "embedding" <=> $1::vector
       LIMIT $4`,
      vectorLiteral,
      conversationId,
      threshold,
      topK
    );

    const seen = new Set<string>();
    const results: RetrievedMemoryChunk[] = [];
    for (const row of rows) {
      const key = `${row.sourceType}:${row.sourceId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        content: row.content,
        sourceType: row.sourceType,
        sourceId: row.sourceId,
        similarity: row.similarity,
      });
    }
    return results;
  } catch {
    return keywordFallback(conversationId, query, topK);
  }
}

async function keywordFallback(
  conversationId: string,
  query: string,
  limit: number
): Promise<RetrievedMemoryChunk[]> {
  const words = query
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3)
    .slice(0, 8);

  if (words.length === 0) return [];

  const rows = await prisma.memoryEmbedding.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const scored = rows
    .map((row) => {
      const lower = row.content.toLowerCase();
      const hits = words.filter((w) => lower.includes(w)).length;
      return { row, hits };
    })
    .filter((s) => s.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, limit);

  return scored.map(({ row, hits }) => ({
    content: row.content,
    sourceType: row.sourceType,
    sourceId: row.sourceId,
    similarity: hits / words.length,
  }));
}
