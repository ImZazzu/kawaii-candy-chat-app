import { CharacterCard, CharacterCardData } from "@/components/characters/character-card";

export type CharacterSummary = CharacterCardData;

export function CharacterSummaryCard({ character }: { character: CharacterCardData }) {
  return <CharacterCard character={character} variant="compact" showChatButton={false} />;
}
