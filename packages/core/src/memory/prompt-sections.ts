import type { AllocatedMemoryPrompt } from "./types";

export function buildMemoryPromptSections(allocated: AllocatedMemoryPrompt): string[] {
  const sections: string[] = [];

  if (allocated.worldInformationText?.trim()) {
    sections.push("", "[World Information]", allocated.worldInformationText.trim());
  }

  if (allocated.characterRelationshipsText?.trim()) {
    sections.push("", "[Character Relationships]", allocated.characterRelationshipsText.trim());
  }

  if (allocated.authorsNotesText?.trim()) {
    sections.push("", "[Author Notes]", allocated.authorsNotesText.trim());
  }

  if (allocated.jailbreakResistanceText?.trim()) {
    sections.push("", "[Character Integrity]", allocated.jailbreakResistanceText.trim());
  }

  if (allocated.triggeredLoreText?.trim()) {
    sections.push("", "[Triggered Lore]", allocated.triggeredLoreText.trim());
  }

  if (allocated.currentContextText?.trim()) {
    sections.push("", "[Current Context]", allocated.currentContextText.trim());
  }

  if (allocated.pinnedMemoriesText?.trim()) {
    sections.push(
      "",
      "[Pinned Memories]",
      "Known facts from this conversation (may include user-confirmed details):",
      allocated.pinnedMemoriesText.trim()
    );
  }

  if (allocated.rollingSummaryText?.trim()) {
    sections.push("", "[Conversation Summary]", allocated.rollingSummaryText.trim());
  }

  if (allocated.retrievedMemoriesText?.trim()) {
    sections.push(
      "",
      "[Relevant Retrieved Memories]",
      "Context recalled because it may relate to the latest message:",
      allocated.retrievedMemoriesText.trim()
    );
  }

  return sections;
}
