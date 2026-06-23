import { generateBotResponse } from "@/lib/ai-gateway/gateway";
import { InferenceResult, StreamEvent } from "@/lib/ai-gateway/types";
import { prisma } from "@/lib/db";
import { detectNsfwContent } from "@/lib/moderation/nsfw-detector";
import { normalizeUserTier } from "@/lib/subscriptions/plans";
import { getMaxContextMessagesForTier } from "@/lib/subscriptions/plan-limits";
import { CONTINUE_NUDGE, resolveConversationAiSettings } from "./conversation-settings";
import { trimHistoryForPlan } from "./history-window";
import { getPlatformCorePrompt, getSfwGuardrailPrompt } from "./platform-prompt";
import { buildChatMessages } from "./prompt-builder";
import * as repo from "./repository";
import {
  createConversationSchema,
  sendMessageSchema,
  updateConversationSettingsSchema,
} from "./schema";

const SFW_REINFORCEMENT =
  "[System note: The user declined mature content. Keep this response strictly SFW.]";

export async function startConversation(userId: string, raw: unknown) {
  const { botId } = createConversationSchema.parse(raw);
  return repo.createConversation(userId, botId);
}

export async function updateConversationSettings(
  conversationId: string,
  userId: string,
  raw: unknown
) {
  const conversation = await repo.getConversationById(conversationId);
  if (!conversation || conversation.userId !== userId) {
    throw new Error("Conversation not found");
  }

  const parsed = updateConversationSettingsSchema.parse(raw);
  return repo.updateConversationSettings(conversationId, parsed);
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

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const tier = await normalizeUserTier(user.subscriptionTier);
  const maxContextMessages = await getMaxContextMessagesForTier(tier);
  const aiSettings = resolveConversationAiSettings(conversation);
  const corePrompt = await getPlatformCorePrompt();
  const nsfwEnabled = user.nsfwEnabled;
  const sfwGuardrail = nsfwEnabled ? null : await getSfwGuardrailPrompt();

  const isContinue = parsed.action === "continue";
  let userMessage: string;
  let historyForPrompt = trimHistoryForPlan(conversation.messages, maxContextMessages).map((m) => ({
    role: m.role,
    content: m.content,
  }));
  let appendTargetId: string | null = null;
  let reinforceSfw = false;

  if (isContinue) {
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    if (!lastMessage || lastMessage.role !== "assistant" || !lastMessage.content.trim()) {
      throw new Error("Nothing to continue");
    }

    if (parsed.targetMessageId && parsed.targetMessageId !== lastMessage.id) {
      throw new Error("Invalid continue target");
    }

    appendTargetId = lastMessage.id;
    userMessage = CONTINUE_NUDGE;
  } else {
    userMessage = parsed.content!.trim();
    await repo.createMessage(conversationId, "user", userMessage);
    historyForPrompt = [...historyForPrompt, { role: "user", content: userMessage }];

    if (!nsfwEnabled && detectNsfwContent(userMessage)) {
      yield { type: "nsfw_detected" as const, source: "user" };
      reinforceSfw = true;
    }
  }

  const promptUserMessage = reinforceSfw ? `${userMessage}\n\n${SFW_REINFORCEMENT}` : userMessage;

  const messages = buildChatMessages({
    bot: conversation.bot,
    history: historyForPrompt,
    userMessage: promptUserMessage,
    corePrompt,
    sfwGuardrail,
    customMemory: conversation.customMemory,
    customPrompt: conversation.customPrompt,
  });

  const stream = await generateBotResponse({
    messages,
    tier,
    modelId,
    temperature: aiSettings.temperature,
    max_tokens: aiSettings.maxTokens,
    top_p: aiSettings.topP,
  });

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

  if (!nsfwEnabled && detectNsfwContent(fullResponse)) {
    yield { type: "nsfw_detected" as const, source: "assistant" };
  }

  let savedMessage;
  if (isContinue && appendTargetId) {
    savedMessage = await repo.appendToMessage(
      appendTargetId,
      conversationId,
      fullResponse,
      metadata
    );
  } else {
    savedMessage = await repo.createMessage(
      conversationId,
      "assistant",
      fullResponse,
      metadata
    );
  }

  yield {
    type: "done" as const,
    metadata: {
      ...metadata,
      messageId: savedMessage.id,
    },
  };
}
