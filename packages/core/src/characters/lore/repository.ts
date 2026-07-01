import { prisma } from "@kawaii/db";
import type { LoreEntryInput } from "./schema";
import { MAX_LORE_ENTRIES_PER_CHARACTER } from "./schema";

export async function getLoreEntriesForCharacter(characterId: string) {
  return prisma.characterLoreEntry.findMany({
    where: { characterId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function replaceLoreEntries(characterId: string, entries: LoreEntryInput[]) {
  if (entries.length > MAX_LORE_ENTRIES_PER_CHARACTER) {
    throw new Error(`Maximum ${MAX_LORE_ENTRIES_PER_CHARACTER} lore entries allowed`);
  }

  return prisma.$transaction(async (tx) => {
    await tx.characterLoreEntry.deleteMany({ where: { characterId } });
    if (entries.length === 0) return [];

    await tx.characterLoreEntry.createMany({
      data: entries.map((entry, index) => ({
        characterId,
        title: entry.title,
        category: entry.category,
        content: entry.content,
        keywords: entry.keywords,
        priority: entry.priority,
        sortOrder: entry.sortOrder ?? index,
        isActive: entry.isActive ?? true,
        source: entry.source ?? "manual",
      })),
    });

    return tx.characterLoreEntry.findMany({
      where: { characterId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  });
}

export async function assertCharacterOwnedByUser(characterId: string, userId: string) {
  const character = await prisma.character.findFirst({
    where: { id: characterId, creatorId: userId },
    select: { id: true },
  });
  if (!character) throw new Error("Character not found");
  return character;
}
