import { randomUUID } from "node:crypto";
import { resolveImageModelForUser } from "../admin/models/service";
import { generateImage } from "../ai-gateway/openrouter-images";
import { buildFirstMessageVariableContext } from "../chat/variables/context";
import { substituteCreatorText } from "../chat/variables/character-text";
import { CREDIT_TRANSACTION_TYPES } from "../credits/constants";
import { deductCredits, getBalance } from "../credits/credit-service";
import { normalizeUserTier } from "../subscriptions/plans";
import { MAX_IMAGE_BYTES } from "../storage/config";

export interface GenerateCharacterAvatarInput {
  userId: string;
  userTier: string;
  modelOpenRouterId: string;
  prompt?: string;
  imageGenPrompt?: string;
  characterName?: string;
  description?: string;
  systemPrompt?: string;
  rules?: string;
}

export interface GenerateCharacterAvatarResult {
  buffer: Buffer;
  contentType: string;
  creditsCharged: number;
  balance: number;
  modelUsed: string;
}

function buildAvatarPrompt(input: GenerateCharacterAvatarInput): string {
  const variableContext = buildFirstMessageVariableContext(
    {
      name: input.characterName?.trim() || "character",
      description: input.description ?? null,
      systemPrompt: input.systemPrompt?.trim() ?? "",
      rules: input.rules?.trim() ?? "",
    },
    null
  );

  const customPrompt = input.prompt?.trim() || input.imageGenPrompt?.trim();
  if (customPrompt) {
    return substituteCreatorText(customPrompt, variableContext);
  }

  const name = input.characterName?.trim() || "character";
  const description = input.description?.trim();
  const descriptionPart = description ? ` ${description}.` : "";
  return `Portrait avatar for character "${name}".${descriptionPart} High quality, centered face, suitable for a profile picture, clean background.`;
}

export async function generateCharacterAvatar(
  input: GenerateCharacterAvatarInput
): Promise<GenerateCharacterAvatarResult> {
  const tier = await normalizeUserTier(input.userTier);
  const model = await resolveImageModelForUser(tier, input.modelOpenRouterId);
  const creditCost = model.creditCost ?? 0;

  if (creditCost > 0) {
    const balance = await getBalance(input.userId);
    if (balance < creditCost) {
      throw new Error("Insufficient credits for avatar generation");
    }
  }

  const generated = await generateImage({
    model: model.openRouterId,
    prompt: buildAvatarPrompt(input),
    aspectRatio: "4:5",
  });

  if (generated.buffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Generated image is too large. Try a shorter prompt or different model.");
  }

  let balance = await getBalance(input.userId);
  let creditsCharged = 0;

  if (creditCost > 0) {
    const referenceId = `avatar:${input.userId}:${randomUUID()}`;
    const result = await deductCredits(
      input.userId,
      creditCost,
      CREDIT_TRANSACTION_TYPES.avatarGeneration,
      referenceId,
      `Avatar generation with ${model.name}`
    );
    creditsCharged = creditCost;
    balance = result.balance;
  }

  return {
    buffer: generated.buffer,
    contentType: generated.contentType,
    creditsCharged,
    balance,
    modelUsed: model.openRouterId,
  };
}
