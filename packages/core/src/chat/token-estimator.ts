export const CHARS_PER_TOKEN = 3.5;
export const MESSAGE_OVERHEAD = 8;
export const SAFETY_MARGIN = 0.85;
export const MAX_CONTEXT_TOKENS_CAP = 500_000;

export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / CHARS_PER_TOKEN);
}

export function estimateMessageTokens(message: { role: string; content: string }): number {
  return estimateTokens(message.content) + MESSAGE_OVERHEAD;
}

export function estimateMessagesTokens(messages: { role: string; content: string }[]): number {
  return messages.reduce((sum, msg) => sum + estimateMessageTokens(msg), 0);
}

export function effectiveTokenBudget(planMaxContextTokens: number): number {
  const capped = Math.min(Math.max(1, planMaxContextTokens), MAX_CONTEXT_TOKENS_CAP);
  return Math.floor(capped * SAFETY_MARGIN);
}

export function truncateTextToTokenBudget(text: string, tokenBudget: number): string {
  if (tokenBudget <= 0) return "";
  if (estimateTokens(text) <= tokenBudget) return text;

  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const slice = text.slice(0, mid);
    if (estimateTokens(slice) <= tokenBudget) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }

  return text.slice(0, low).trimEnd();
}
