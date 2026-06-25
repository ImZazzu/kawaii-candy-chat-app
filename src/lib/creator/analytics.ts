import { prisma } from "@/lib/db";

export async function getCreatorStats(userId: string) {
  const [tipsReceived, bots, conversationCounts] = await Promise.all([
    prisma.botTip.aggregate({
      where: { toUserId: userId },
      _sum: { amount: true },
      _count: { id: true },
    }),
    prisma.bot.findMany({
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
      by: ["botId"],
      where: { bot: { creatorId: userId } },
      _count: { id: true },
    }),
  ]);

  const totalChats = conversationCounts.reduce((sum, row) => sum + row._count.id, 0);

  return {
    tipsReceivedCredits: tipsReceived._sum.amount ?? 0,
    tipCount: tipsReceived._count.id,
    totalChats,
    bots: bots.map((bot) => ({
      id: bot.id,
      name: bot.name,
      visibility: bot.visibility,
      likes: bot._count.likes,
      chats: bot._count.conversations,
      tips: bot._count.tips,
    })),
  };
}
