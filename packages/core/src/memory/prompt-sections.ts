import type { AllocatedMemoryPrompt } from "./types";

export function buildMemoryPromptSections(allocated: AllocatedMemoryPrompt): string[] {
  const sections: string[] = [];

  if (allocated.scenarioText?.trim()) {
    sections.push("", "[Scenario]", allocated.scenarioText.trim());
  }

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

  if (allocated.worldStateText?.trim()) {
    sections.push("", "[Current World State]", allocated.worldStateText.trim());
  }

  if (allocated.pinnedMemoriesText?.trim()) {
    sections.push(
      "",
      "[Pinned Memories]",
      "Known facts from this conversation (may include user-confirmed details):",
      allocated.pinnedMemoriesText.trim()
    );
  }

  if (allocated.characterMemoryText?.trim()) {
    sections.push("", "[Character Memory]", allocated.characterMemoryText.trim());
  }

  if (allocated.triggeredLoreText?.trim()) {
    sections.push("", "[Triggered Lore]", allocated.triggeredLoreText.trim());
  }

  if (allocated.retrievedMemoriesText?.trim()) {
    sections.push(
      "",
      "[Relevant Retrieved Memories]",
      "Context recalled because it may relate to the latest message:",
      allocated.retrievedMemoriesText.trim()
    );
  }

  if (allocated.rollingSummaryText?.trim()) {
    sections.push("", "[Conversation Summary]", allocated.rollingSummaryText.trim());
  }

  return sections;
}
