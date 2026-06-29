export type ChatMessageMarkupSegment =
  | { type: "text"; content: string }
  | { type: "thought"; content: string };

const THOUGHT_PATTERN = /\*\*([\s\S]*?)\*\*/g;

export function parseChatMessageMarkup(raw: string): ChatMessageMarkupSegment[] {
  if (!raw) {
    return [];
  }

  const segments: ChatMessageMarkupSegment[] = [];
  let lastIndex = 0;

  for (const match of raw.matchAll(THOUGHT_PATTERN)) {
    const index = match.index ?? 0;

    if (index > lastIndex) {
      segments.push({ type: "text", content: raw.slice(lastIndex, index) });
    }

    segments.push({ type: "thought", content: match[1] });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < raw.length) {
    segments.push({ type: "text", content: raw.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: "text", content: raw }];
}
