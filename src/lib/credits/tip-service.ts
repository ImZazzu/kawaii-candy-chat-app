import { z } from "zod";
import { prisma } from "@/lib/db";
import { getPlatformSettings } from "@/lib/admin/platform-settings/service";
import { CREDIT_TRANSACTION_TYPES } from "./constants";

export async function tipBot(botId: string, fromUserId: string, raw: unknown) {
  const settings = await getPlatformSettings();
  const tipBotSchema = z.object({
    amount: z.number().int().min(settings.tipMin).max(settings.tipMax),
  });
  const { amount } = tipBotSchema.parse(raw);

  const bot = await prisma.bot.findUnique({ where: { id: botId } });
  if (!bot) throw new Error("Bot not found");
  if (bot.creatorId === fromUserId) throw new Error("You cannot tip your own bot");

  return prisma.$transaction(async (tx) => {
    const tipper = await tx.user.findUnique({ where: { id: fromUserId } });
    if (!tipper) throw new Error("User not found");
    if (tipper.credits < amount) throw new Error("Insufficient credits");

    const tip = await tx.botTip.create({
      data: {
        botId,
        fromUserId,
        toUserId: bot.creatorId,
        amount,
      },
    });

    await tx.creditTransaction.create({
      data: {
        userId: fromUserId,
        amount: -amount,
        type: CREDIT_TRANSACTION_TYPES.tipSent,
        referenceId: `${tip.id}:sent`,
        description: `Tip for bot ${bot.name}`,
      },
    });
    await tx.creditTransaction.create({
      data: {
        userId: bot.creatorId,
        amount,
        type: CREDIT_TRANSACTION_TYPES.tipReceived,
        referenceId: `${tip.id}:received`,
        description: `Tip received for bot ${bot.name}`,
      },
    });

    await tx.user.update({
      where: { id: fromUserId },
      data: { credits: { decrement: amount } },
    });
    await tx.user.update({
      where: { id: bot.creatorId },
      data: { credits: { increment: amount } },
    });

    const updatedTipper = await tx.user.findUniqueOrThrow({
      where: { id: fromUserId },
      select: { credits: true },
    });

    return { creditsRemaining: updatedTipper.credits, amount };
  });
}
