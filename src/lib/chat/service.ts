import { generateBotResponse } from "@/lib/ai-gateway/gateway";
import { InferenceResult, StreamEvent } from "@/lib/ai-gateway/types";
import { prisma } from "@/lib/db";
import { normalizeUserTier } from "@/lib/subscriptions/plans";
import { getMaxContextMessagesForTier } from "@/lib/subscriptions/plan-limits";
import { trimHistoryForPlan } from "./history-window";
import { getPlatformCorePrompt } from "./platform-prompt";
import { buildChatMessages } from "./prompt-builder";
import * as repo from "./repository";
import { createConversationSchema, sendMessageSchema } from "./schema";

export async function startConversation(userId: string, raw: unknown) {
  const { botId } = createConversationSchema.parse(raw);
  return repo.createConversation(userId, botId);
}

export async function* sendMessageStream(
  conversationId: string,
  userId: string,
  raw: unknown
): AsyncGenerator<StreamEvent> {
  const parsed = sendMessageSchema.parse(raw);
  const conversation = await repo.getConversationById(conversationId);
  if (!conversation || conversation.userId !== userId) {
    throw new Error("Conversation not found");
  }

  const modelId = parsed.modelId ?? conversation.selectedModelId ?? undefined;
  if (parsed.modelId && parsed.modelId !== conversation.selectedModelId) {
    await repo.updateConversationModel(conversationId, parsed.modelId);
  }

  await repo.createMessage(conversationId, "user", parsed.content);

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  const tier = await normalizeUserTier(user.subscriptionTier);
  const maxContextMessages = await getMaxContextMessagesForTier(tier);
  const history = trimHistoryForPlan(conversation.messages, maxContextMessages);

  const corePrompt = await getPlatformCorePrompt();
  const messages = buildChatMessages({
    bot: conversation.bot,
    history,
    userMessage: parsed.content,
    corePrompt,
  });

  const stream = await generateBotResponse({ messages, tier, modelId });
  let fullResponse = "";
  let metadata = { tokensUsed: 0, costCents: 0, modelUsed: "" };

  try {
    for await (const chunk of stream) {
      fullResponse += chunk;
      yield { type: "delta" as const, content: chunk };
    }
    const result = stream as unknown as InferenceResult;
    if (result) {
      metadata = {
        tokensUsed: result.tokensUsed ?? 0,
        costCents: result.costCents ?? 0,
        modelUsed: result.modelUsed ?? "",
      };
    }
  } catch (err) {
    yield { type: "error" as const, message: (err as Error).message };
    return;
  }

  await repo.createMessage(conversationId, "assistant", fullResponse, metadata);
  yield { type: "done" as const, metadata };
}
