import { prisma } from "@/lib/db";

export function createConversation(userId: string, botId: string) {
  return prisma.conversation.create({
    data: { userId, botId },
    include: { bot: { select: { id: true, name: true } } },
  });
}

export function getConversationById(id: string) {
  return prisma.conversation.findUnique({
    where: { id },
    include: { bot: true, messages: { orderBy: { createdAt: "asc" } } },
  });
}

export function createMessage(
  conversationId: string,
  role: string,
  content: string,
  extras?: {
    modelUsed?: string;
    tokensUsed?: number;
    costCents?: number;
  }
) {
  return prisma.message.create({
    data: { conversationId, role, content, ...extras },
  });
}

export function updateConversationModel(conversationId: string, selectedModelId: string) {
  return prisma.conversation.update({
    where: { id: conversationId },
    data: { selectedModelId },
  });
}

export function listConversationsByUser(userId: string) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: {
      bot: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, role: true } },
    },
  });
}

export function getRecentConversationsByUser(userId: string, limit = 4) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: limit,
    include: {
      bot: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, role: true } },
    },
  });
}
