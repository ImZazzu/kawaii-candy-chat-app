import { InferenceMessage } from "../ai-gateway/types";
import { substituteCreatorText, type VariableContext } from "./variables";

const MAX_EXAMPLE_TURNS = 6;
const MAX_OPENING_MESSAGES = 10;

const USER_PREFIX = /^(?:user|{{user}})\s*:\s*/i;
// Character: is canonical; assistant remains accepted for legacy saved characters.
const CHARACTER_PREFIX = /^(?:character|assistant|{{assistant}}|{{char}})\s*:\s*/i;

export function parseExampleDialogues(raw: string): InferenceMessage[] {
  return parseDialogueMessages(raw, MAX_EXAMPLE_TURNS);
}

export function parseOpeningMessages(raw: string): InferenceMessage[] {
  if (!raw.trim()) return [];

  const hasRolePrefix = raw.split("\n").some((line) => {
    const trimmed = line.trim();
    return trimmed && (USER_PREFIX.test(trimmed) || CHARACTER_PREFIX.test(trimmed));
  });

  if (!hasRolePrefix) {
    const messages = raw
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
      .map((content) => ({ role: "assistant" as const, content }));

    return messages.slice(0, MAX_OPENING_MESSAGES);
  }

  return parseDialogueMessages(raw, MAX_OPENING_MESSAGES).slice(0, MAX_OPENING_MESSAGES);
}

function parseDialogueMessages(raw: string, maxAssistantTurns: number): InferenceMessage[] {
  if (!raw.trim()) return [];

  const messages: InferenceMessage[] = [];
  let pendingRole: "user" | "assistant" | null = null;
  let pendingContent: string[] = [];

  function flush() {
    if (pendingRole && pendingContent.length > 0) {
      messages.push({
        role: pendingRole,
        content: pendingContent.join("\n").trim(),
      });
    }
    pendingRole = null;
    pendingContent = [];
  }

  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (USER_PREFIX.test(trimmed)) {
      flush();
      pendingRole = "user";
      pendingContent = [trimmed.replace(USER_PREFIX, "")];
    } else if (CHARACTER_PREFIX.test(trimmed)) {
      flush();
      pendingRole = "assistant";
      pendingContent = [trimmed.replace(CHARACTER_PREFIX, "")];
    } else if (pendingRole) {
      pendingContent.push(trimmed);
    }
  }

  flush();

  const turnCount = messages.filter((m) => m.role === "assistant").length;
  if (turnCount <= maxAssistantTurns) return messages;

  const capped: InferenceMessage[] = [];
  let turns = 0;
  for (const msg of messages) {
    if (msg.role === "assistant") turns++;
    if (turns > maxAssistantTurns) break;
    capped.push(msg);
  }
  return capped;
}

export function parseOpeningMessagesWithVariables(
  raw: string,
  context: VariableContext
): InferenceMessage[] {
  return parseOpeningMessages(raw).map((message) => ({
    ...message,
    content: substituteCreatorText(message.content, context),
  }));
}

export function parseExampleDialoguesWithVariables(
  raw: string,
  context: VariableContext
): InferenceMessage[] {
  return parseExampleDialogues(raw).map((message) => ({
    ...message,
    content: substituteCreatorText(message.content, context),
  }));
}
