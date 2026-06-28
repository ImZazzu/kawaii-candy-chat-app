import { InferenceMessage } from "@/lib/ai-gateway/types";

const MAX_EXAMPLE_TURNS = 6;

const USER_PREFIX = /^(?:user|{{user}})\s*:\s*/i;
const ASSISTANT_PREFIX = /^(?:assistant|{{assistant}}|{{char}}|character)\s*:\s*/i;

export function parseExampleDialogues(raw: string): InferenceMessage[] {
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
    } else if (ASSISTANT_PREFIX.test(trimmed)) {
      flush();
      pendingRole = "assistant";
      pendingContent = [trimmed.replace(ASSISTANT_PREFIX, "")];
    } else if (pendingRole) {
      pendingContent.push(trimmed);
    }
  }

  flush();

  const turnCount = messages.filter((m) => m.role === "assistant").length;
  if (turnCount <= MAX_EXAMPLE_TURNS) return messages;

  const capped: InferenceMessage[] = [];
  let turns = 0;
  for (const msg of messages) {
    if (msg.role === "assistant") turns++;
    if (turns > MAX_EXAMPLE_TURNS) break;
    capped.push(msg);
  }
  return capped;
}

const USER_PLACEHOLDER = /\{\{user\}\}/gi;

export function applyPersonaToExampleMessages(
  messages: InferenceMessage[],
  personaName?: string | null
): InferenceMessage[] {
  if (!personaName?.trim()) {
    return messages;
  }

  return messages.map((message) => ({
    ...message,
    content: message.content.replace(USER_PLACEHOLDER, personaName.trim()),
  }));
}

export function parseExampleDialoguesWithPersona(
  raw: string,
  personaName?: string | null
): InferenceMessage[] {
  return applyPersonaToExampleMessages(parseExampleDialogues(raw), personaName);
}
