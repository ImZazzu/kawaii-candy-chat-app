import { z } from "zod";
import { prisma } from "@/lib/db";

export const createCommentSchema = z.object({
  content: z.string().min(1).max(500),
});

export function listComments(botId: string, limit = 20) {
  return prisma.botComment.findMany({
    where: { botId },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { user: { select: { id: true, name: true, handle: true } } },
  });
}

export function getCommentCount(botId: string) {
  return prisma.botComment.count({ where: { botId } });
}

export async function createComment(botId: string, userId: string, raw: unknown) {
  const { content } = createCommentSchema.parse(raw);
  return prisma.botComment.create({
    data: { botId, userId, content },
    include: { user: { select: { id: true, name: true, handle: true } } },
  });
}
