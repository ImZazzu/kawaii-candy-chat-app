import { z } from "zod";
import { prisma } from "@kawaii/db";
import { getPlatformSettings } from "../admin/platform-settings/service";
import { CREDIT_TRANSACTION_TYPES } from "./constants";

export async function tipCharacter(characterId: string, fromUserId: string, raw: unknown) {
  const settings = await getPlatformSettings();
  const tipCharacterSchema = z.object({
    amount: z.number().int().min(settings.tipMin).max(settings.tipMax),
  });
  const { amount } = tipCharacterSchema.parse(raw);

  const character = await prisma.character.findUnique({ where: { id: characterId } });
  if (!character) throw new Error("Character not found");
  if (character.creatorId === fromUserId) throw new Error("You cannot tip your own character");

  return prisma.$transaction(async (tx) => {
    const tipper = await tx.user.findUnique({ where: { id: fromUserId } });
    if (!tipper) throw new Error("User not found");
    if (tipper.credits < amount) throw new Error("Insufficient credits");

    const tip = await tx.characterTip.create({
      data: {
        characterId,
        fromUserId,
        toUserId: character.creatorId,
        amount,
      },
    });

    await tx.creditTransaction.create({
      data: {
        userId: fromUserId,
        amount: -amount,
        type: CREDIT_TRANSACTION_TYPES.tipSent,
        referenceId: `${tip.id}:sent`,
        description: `Tip for ${character.name}`,
      },
    });
    await tx.creditTransaction.create({
      data: {
        userId: character.creatorId,
        amount,
        type: CREDIT_TRANSACTION_TYPES.tipReceived,
        referenceId: `${tip.id}:received`,
        description: `Tip received for ${character.name}`,
      },
    });

    await tx.user.update({
      where: { id: fromUserId },
      data: { credits: { decrement: amount } },
    });
    await tx.user.update({
      where: { id: character.creatorId },
      data: { credits: { increment: amount } },
    });

    const updatedTipper = await tx.user.findUniqueOrThrow({
      where: { id: fromUserId },
      select: { credits: true },
    });

    return { creditsRemaining: updatedTipper.credits, amount };
  });
}
