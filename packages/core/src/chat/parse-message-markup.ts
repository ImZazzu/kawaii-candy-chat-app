export type ChatMessageMarkupSegment =
  | { type: "text"; content: string }
  | { type: "thought"; content: string };

const THOUGHT_PATTERN = /\*\*([\s\S]*?)\*\*/g;
const EMPHASIS_PATTERN = /\*([^*\n]+)\*/g;

function parseEmphasisSegments(text: string): ChatMessageMarkupSegment[] {
  const segments: ChatMessageMarkupSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(EMPHASIS_PATTERN)) {
    const index = match.index ?? 0;

    if (index > lastIndex) {
      segments.push({ type: "text", content: text.slice(lastIndex, index) });
    }

    segments.push({ type: "thought", content: match[1] });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", content: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: "text", content: text }];
}

function expandTextSegments(segments: ChatMessageMarkupSegment[]): ChatMessageMarkupSegment[] {
  return segments.flatMap((segment) =>
    segment.type === "text" ? parseEmphasisSegments(segment.content) : [segment]
  );
}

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

  const withThoughts =
    segments.length > 0 ? segments : [{ type: "text" as const, content: raw }];

  return expandTextSegments(withThoughts);
}
