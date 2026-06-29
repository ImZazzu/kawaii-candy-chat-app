import { prisma } from "@kawaii/db";

export async function getCreatorStats(userId: string) {
  const [tipsReceived, characters, conversationCounts] = await Promise.all([
    prisma.characterTip.aggregate({
      where: { toUserId: userId },
      _sum: { amount: true },
      _count: { id: true },
    }),
    prisma.character.findMany({
      where: { creatorId: userId },
      select: {
        id: true,
        name: true,
        visibility: true,
        _count: { select: { likes: true, conversations: true, tips: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    prisma.conversation.groupBy({
      by: ["characterId"],
      where: { character: { creatorId: userId } },
      _count: { id: true },
    }),
  ]);

  const totalChats = conversationCounts.reduce((sum, row) => sum + row._count.id, 0);

  return {
    tipsReceivedCredits: tipsReceived._sum.amount ?? 0,
    tipCount: tipsReceived._count.id,
    totalChats,
    characters: characters.map((character) => ({
      id: character.id,
      name: character.name,
      visibility: character.visibility,
      likes: character._count.likes,
      chats: character._count.conversations,
      tips: character._count.tips,
    })),
  };
}
