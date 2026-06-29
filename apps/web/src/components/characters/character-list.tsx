import { BotOff } from "lucide-react";
import { CharacterCard, CharacterCardData } from "@/components/characters/character-card";
import { EmptyState } from "@/components/shared/empty-state";
import { DISCOVER_CREATE } from "@kawaii/core/navigation/paths";

interface CharacterListProps {
  characters: CharacterCardData[];
  emptyMessage?: string;
  variant?: "default" | "compact";
  showCreator?: boolean;
  isLoggedIn?: boolean;
}

export function CharacterList({
  characters,
  emptyMessage,
  variant = "default",
  showCreator = true,
  isLoggedIn = false,
}: CharacterListProps) {
  if (characters.length === 0) {
    return (
      <EmptyState
        icon={BotOff}
        title="No characters found"
        description={emptyMessage ?? "No characters match your search."}
        actionLabel="Create a character"
        actionHref={DISCOVER_CREATE}
      />
    );
  }

  return (
    <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {characters.map((character) => (
        <CharacterCard
          key={character.id}
          character={character}
          variant={variant}
          showCreator={showCreator}
          isLoggedIn={isLoggedIn}
          className="h-full"
        />
      ))}
    </div>
  );
}

export type { CharacterCardData as CharacterListItem };
