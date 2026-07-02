export interface PinnedMemoryCandidate {
  id: string;
  category: string;
  content: string;
  source: string;
  confidence: number;
  createdAt: Date;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "is",
  "it",
  "i",
  "you",
  "we",
  "they",
  "my",
  "your",
  "me",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function messageRelevanceScore(content: string, userMessage: string): number {
  const msgTokens = new Set(tokenize(userMessage));
  if (!msgTokens.size) return 0;
  const pinTokens = tokenize(content);
  if (!pinTokens.length) return 0;
  let hits = 0;
  for (const t of pinTokens) {
    if (msgTokens.has(t)) hits += 1;
  }
  return hits / pinTokens.length;
}

function tierForPin(pin: PinnedMemoryCandidate, userMessage: string): number {
  if (pin.source === "user") return 1;
  const relevance = messageRelevanceScore(pin.content, userMessage);
  if (relevance >= 0.25) return 2;
  if (pin.source === "auto" && pin.confidence >= 0.8) return 3;
  return 4;
}

function comparePins(a: PinnedMemoryCandidate, b: PinnedMemoryCandidate, userMessage: string): number {
  const tierA = tierForPin(a, userMessage);
  const tierB = tierForPin(b, userMessage);
  if (tierA !== tierB) return tierA - tierB;

  if (tierA === 2) {
    const relDiff =
      messageRelevanceScore(b.content, userMessage) -
      messageRelevanceScore(a.content, userMessage);
    if (relDiff !== 0) return relDiff > 0 ? 1 : -1;
  }

  if (tierA === 3 || tierA === 4) {
    const confDiff = b.confidence - a.confidence;
    if (confDiff !== 0) return confDiff > 0 ? 1 : -1;
  }

  return b.createdAt.getTime() - a.createdAt.getTime();
}

export function rankPinnedMemoriesForInjection(
  pins: PinnedMemoryCandidate[],
  userMessage: string,
  maxInjected: number
): PinnedMemoryCandidate[] {
  if (!pins.length || maxInjected <= 0) return [];
  return [...pins].sort((a, b) => comparePins(a, b, userMessage)).slice(0, maxInjected);
}
