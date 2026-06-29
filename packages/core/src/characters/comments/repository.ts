import { z } from "zod";
import { prisma } from "@kawaii/db";

export const createCommentSchema = z.object({
  content: z.string().min(1).max(500),
});

export function listComments(characterId: string, limit = 20) {
  return prisma.characterComment.findMany({
    where: { characterId },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { user: { select: { id: true, name: true, handle: true } } },
  });
}

export function getCommentCount(characterId: string) {
  return prisma.characterComment.count({ where: { characterId } });
}

export async function createComment(characterId: string, userId: string, raw: unknown) {
  const { content } = createCommentSchema.parse(raw);
  return prisma.characterComment.create({
    data: { characterId, userId, content },
    include: { user: { select: { id: true, name: true, handle: true } } },
  });
}
