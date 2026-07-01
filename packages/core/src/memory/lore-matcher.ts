import type { CharacterLoreEntry } from "@prisma/client";
import type { TriggeredLoreEntry } from "./types";

const PRIORITY_ORDER: Record<string, number> = { high: 3, medium: 2, low: 1 };

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^\w\s']/g, " ");
}

function keywordMatches(message: string, keyword: string): boolean {
  const normalizedKeyword = keyword.trim().toLowerCase();
  if (!normalizedKeyword) return false;

  if (normalizedKeyword.includes(" ")) {
    return message.includes(normalizedKeyword);
  }

  const pattern = new RegExp(`\\b${escapeRegex(normalizedKeyword)}\\b`, "i");
  return pattern.test(message);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function matchLoreEntries(
  userMessage: string,
  entries: CharacterLoreEntry[],
  maxMatches = 3
): TriggeredLoreEntry[] {
  const normalized = normalizeText(userMessage);
  const matches: TriggeredLoreEntry[] = [];

  const activeEntries = entries.filter((e) => e.isActive);

  for (const entry of activeEntries) {
    const matched = entry.keywords.some((kw) => keywordMatches(normalized, kw));
    if (!matched) continue;
    matches.push({
      id: entry.id,
      title: entry.title,
      category: entry.category,
      content: entry.content,
      priority: entry.priority,
    });
  }

  return matches
    .sort((a, b) => (PRIORITY_ORDER[b.priority] ?? 0) - (PRIORITY_ORDER[a.priority] ?? 0))
    .slice(0, maxMatches);
}

export function getAlwaysOnCharacterContext(character: {
  scenario?: string | null;
  worldInformation?: string | null;
  characterRelationships?: string | null;
  authorsNotes?: string | null;
  jailbreakResistance?: string | null;
}) {
  return {
    scenario: character.scenario?.trim() || null,
    worldInformation: character.worldInformation?.trim() || null,
    characterRelationships: character.characterRelationships?.trim() || null,
    authorsNotes: character.authorsNotes?.trim() || null,
    jailbreakResistance: character.jailbreakResistance?.trim() || null,
  };
}
