export const DEFAULT_CONVERSATION_AI_SETTINGS = {
  temperature: 0.9,
  maxTokens: 1024,
  topP: 1.0,
} as const;

export const MAX_CUSTOM_MEMORY_CHARS = 5000;

export const CONTINUE_NUDGE =
  "[Continue your previous response. Do not repeat what you already said.]";

export interface ConversationAiSettingsInput {
  temperature?: number | null;
  maxTokens?: number | null;
  topP?: number | null;
}

export function resolveConversationAiSettings(conversation: ConversationAiSettingsInput) {
  return {
    temperature: conversation.temperature ?? DEFAULT_CONVERSATION_AI_SETTINGS.temperature,
    maxTokens: conversation.maxTokens ?? DEFAULT_CONVERSATION_AI_SETTINGS.maxTokens,
    topP: conversation.topP ?? DEFAULT_CONVERSATION_AI_SETTINGS.topP,
  };
}

export interface ConversationSettingsState {
  title: string | null;
  customMemory: string | null;
  customPrompt: string | null;
  temperature: number | null;
  maxTokens: number | null;
  topP: number | null;
  personaId: string | null;
}

export function toConversationSettingsState(
  conversation: ConversationSettingsState
): ConversationSettingsState {
  return {
    title: conversation.title ?? null,
    customMemory: conversation.customMemory ?? null,
    customPrompt: conversation.customPrompt ?? null,
    temperature: conversation.temperature ?? null,
    maxTokens: conversation.maxTokens ?? null,
    topP: conversation.topP ?? null,
    personaId: conversation.personaId ?? null,
  };
}
