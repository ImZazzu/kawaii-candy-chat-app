export const MAX_CONTEXT_MESSAGES_CAP = 500;

export function trimHistoryForPlan<T extends { role: string; content: string }>(
  messages: T[],
  maxContextMessages: number
): T[] {
  const cap = Math.min(Math.max(1, maxContextMessages), MAX_CONTEXT_MESSAGES_CAP);
  return messages.slice(-cap);
}
