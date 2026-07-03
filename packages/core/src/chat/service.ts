import { generateCharacterResponse } from "../ai-gateway/gateway";
import { InferenceResult, StreamEvent } from "../ai-gateway/types";
import { prisma } from "@kawaii/db";
import { NsfwCharacterBlockedError } from "../characters/errors";
import { isNsfwEnabled } from "../user/content-preferences";
import { detectNsfwContent } from "../moderation/nsfw-detector";
import { normalizeUserTier } from "../subscriptions/plans";
import { getPlanMemoryConfig } from "../subscriptions/plan-limits";
import {
  getPlanEnvelopeAfterSafety,
  PROMPT_SAFETY_BUFFER_TOKENS,
  resolveEffectivePromptBudget,
} from "../subscriptions/plan-memory";
import { resolveModelForUser } from "../admin/models/repository";
import { ensureModelContextWindow } from "../admin/models/context-window";
import { assertWithinDailyLimit, DailyMessageLimitError } from "../subscriptions/daily-message-limit";
import { CONTINUE_NUDGE, resolveConversationAiSettings } from "./conversation-settings";
import { getPlatformCorePrompt, getSfwGuardrailPrompt } from "./platform-prompt";
import { buildContextWithinBudget, ContextBudgetExceededError } from "./context-budget";
import { buildChatMessages } from "./prompt-builder";
import {
  computePromptBudgetBreakdown,
  logPromptBudgetBreakdown,
} from "./prompt-budget-debug";
import { buildUserPersonaPromptSection } from "../persona/prompt";
import { resolveConversationPersona, assertPersonaOwnedByUser } from "../persona/service";
import { buildVariableContext, PersonaRequiredError } from "./variables";
import * as repo from "./repository";
import {
  buildMemoryContextForSend,
  maintainConversationMemory,
} from "../memory/maintainer";
import {
  createConversationSchema,
  sendMessageSchema,
  updateConversationSettingsSchema,
} from "./schema";

const SFW_REINFORCEMENT =
  "[System note: The user declined mature content. Keep this response strictly SFW.]";

function streamErrorFrom(err: unknown): StreamEvent {
  if (err instanceof DailyMessageLimitError) {
    return { type: "error", message: err.message, code: err.code };
  }
  if (err instanceof ContextBudgetExceededError) {
    return { type: "error", message: err.message, code: err.code };
  }
  if (err instanceof PersonaRequiredError) {
    return { type: "error", message: err.message, code: err.code };
  }
  return { type: "error", message: (err as Error).message };
}

export async function startConversation(userId: string, raw: unknown) {
  const { characterId } = createConversationSchema.parse(raw);

  const [user, character] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { defaultPersonaId: true, nsfwEnabled: true, age: true },
    }),
    prisma.character.findUniqueOrThrow({
      where: { id: characterId },
      select: { isNsfw: true },
    }),
  ]);

  if (character.isNsfw && !isNsfwEnabled(user)) {
    throw new NsfwCharacterBlockedError();
  }

  return await repo.createConversation(userId, characterId, user.defaultPersonaId);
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

  if (parsed.personaId) {
    await assertPersonaOwnedByUser(parsed.personaId, userId);
  }

  return repo.updateConversationSettings(conversationId, parsed);
}

export async function deleteConversation(conversationId: string, userId: string) {
  const conversation = await repo.getConversationById(conversationId);
  if (!conversation || conversation.userId !== userId) {
    throw new Error("Conversation not found");
  }

  const result = await repo.deleteConversation(conversationId, userId);
  if (result.count === 0) {
    throw new Error("Conversation not found");
  }

  return { success: true };
}

export async function* sendMessageStream(
  conversationId: string,
  userId: string,
  raw: unknown
): AsyncGenerator<StreamEvent> {
  try {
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
    const memoryConfig = await getPlanMemoryConfig(tier);
    const aiSettings = resolveConversationAiSettings(conversation);
    const corePrompt = await getPlatformCorePrompt();
    const nsfwEnabled = user.nsfwEnabled;
    const sfwGuardrail = nsfwEnabled ? null : await getSfwGuardrailPrompt();

    const userPersona = await resolveConversationPersona(conversation.personaId, userId);
    if (!userPersona) {
      throw new PersonaRequiredError();
    }

    const variableContext = buildVariableContext({
      character: conversation.character,
      persona: userPersona,
    });

    const isContinue = parsed.action === "continue";
    let userMessage: string;
    let historyBase = conversation.messages.map((m) => ({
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
      await assertWithinDailyLimit(userId, tier);
      await repo.createMessage(conversationId, "user", userMessage);

      if (!nsfwEnabled && detectNsfwContent(userMessage)) {
        yield { type: "nsfw_detected" as const, source: "user" };
        reinforceSfw = true;
      }
    }

    const promptUserMessage = reinforceSfw ? `${userMessage}\n\n${SFW_REINFORCEMENT}` : userMessage;

    const resolvedModel = await resolveModelForUser(tier, modelId);
    const modelContextWindow = await ensureModelContextWindow(resolvedModel);
    const effectiveBudget = resolveEffectivePromptBudget({
      plan: memoryConfig,
      modelContextWindowTokens: modelContextWindow,
      responseReserveTokens: aiSettings.maxTokens,
      safetyBufferTokens: PROMPT_SAFETY_BUFFER_TOKENS,
    });

    const { allocated: memoryPrompt } = await buildMemoryContextForSend({
      conversationId,
      characterId: conversation.characterId,
      userMessage: promptUserMessage,
      memoryConfig,
      variableContext,
      character: {
        worldInformation: conversation.character.worldInformation,
        characterRelationships: conversation.character.characterRelationships,
        authorsNotes: conversation.character.authorsNotes,
        jailbreakResistance: conversation.character.jailbreakResistance,
        loreEntries: conversation.character.loreEntries,
      },
    });

    const budgetResult = buildContextWithinBudget({
      character: conversation.character,
      history: historyBase,
      userMessage: promptUserMessage,
      corePrompt,
      sfwGuardrail,
      userPersona,
      customMemory: conversation.customMemory,
      customPrompt: conversation.customPrompt,
      memoryPrompt,
      responseReserveTokens: aiSettings.maxTokens,
      effectiveBudget,
      recentMessageTokenBudget: memoryConfig.recentMessageTokenBudget,
      variableContext,
    });

    const messages = buildChatMessages({
      character: conversation.character,
      history: budgetResult.history,
      userMessage: promptUserMessage,
      corePrompt,
      sfwGuardrail,
      userPersona: budgetResult.userPersona,
      customMemory: budgetResult.customMemory,
      customPrompt: budgetResult.customPrompt,
      memoryPrompt: budgetResult.memoryPrompt,
      examples: budgetResult.examples,
      variableContext,
    });

    const personaSection = buildUserPersonaPromptSection(budgetResult.userPersona);
    logPromptBudgetBreakdown(
      computePromptBudgetBreakdown({
        corePrompt,
        sfwGuardrail,
        personaSection,
        characterName: conversation.character.name,
        characterDescription: conversation.character.description ?? "—",
        personality: conversation.character.systemPrompt,
        rules: conversation.character.rules,
        customMemory: budgetResult.customMemory,
        customPrompt: budgetResult.customPrompt,
        memoryPrompt: budgetResult.memoryPrompt,
        examples: budgetResult.examples,
        history: budgetResult.history,
        userMessage: promptUserMessage,
        effectiveBudget,
        planEnvelopeTokens: getPlanEnvelopeAfterSafety(memoryConfig),
        modelContextWindowTokens: modelContextWindow,
        responseReserveTokens: aiSettings.maxTokens,
        safetyBufferTokens: PROMPT_SAFETY_BUFFER_TOKENS,
        degradedSections: budgetResult.degradedSections,
      })
    );

    const stream = await generateCharacterResponse({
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
      yield streamErrorFrom(err);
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

    if (!isContinue && userMessage !== CONTINUE_NUDGE) {
      void maintainConversationMemory({
        conversationId,
        characterId: conversation.characterId,
        userId,
        tierSlug: tier,
        userMessage,
        assistantMessage: fullResponse,
        assistantMessageId: savedMessage.id,
      });
    }
  } catch (err) {
    yield streamErrorFrom(err);
  }
}
