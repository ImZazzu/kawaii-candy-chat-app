import { z } from "zod";
import { prisma } from "@/lib/db";

export const tipBotSchema = z.object({
  amount: z.number().int().min(1).max(10000),
});

export async function tipBot(botId: string, fromUserId: string, raw: unknown) {
  const { amount } = tipBotSchema.parse(raw);

  const bot = await prisma.bot.findUnique({ where: { id: botId } });
  if (!bot) throw new Error("Bot not found");
  if (bot.creatorId === fromUserId) throw new Error("You cannot tip your own bot");

  return prisma.$transaction(async (tx) => {
    const tipper = await tx.user.findUnique({ where: { id: fromUserId } });
    if (!tipper) throw new Error("User not found");
    if (tipper.credits < amount) throw new Error("Insufficient credits");

    await tx.user.update({
      where: { id: fromUserId },
      data: { credits: { decrement: amount } },
    });

    await tx.user.update({
      where: { id: bot.creatorId },
      data: { credits: { increment: amount } },
    });

    await tx.botTip.create({
      data: {
        botId,
        fromUserId,
        toUserId: bot.creatorId,
        amount,
      },
    });

    const updatedTipper = await tx.user.findUniqueOrThrow({
      where: { id: fromUserId },
      select: { credits: true },
    });

    return { creditsRemaining: updatedTipper.credits, amount };
  });
}
