import { guideCharacterCreationPath } from "@kawaii/core/navigation/paths";

export type CharacterFieldHintKey =
  | "description"
  | "systemPrompt"
  | "openingMessages"
  | "rules"
  | "jailbreakResistance"
  | "startingSituation"
  | "exampleDialogues"
  | "lorebook"
  | "worldInformation"
  | "characterRelationships"
  | "authorsNotes"
  | "imageGenPrompt"
  | "visibility"
  | "tags";

export interface CharacterFieldHint {
  hint: string;
  guideSlug?: string;
}

export const CHARACTER_FIELD_HINTS: Record<CharacterFieldHintKey, CharacterFieldHint> = {
  description: {
    hint: "Public blurb shown on Discover cards. Not the same as the AI system prompt.",
    guideSlug: "",
  },
  systemPrompt: {
    hint: "Core personality and backstory. Injected into every message.",
    guideSlug: "personality",
  },
  openingMessages: {
    hint: "First lines users see when starting a chat. Supports {{user}} and {{char}}.",
    guideSlug: "greetings",
  },
  rules: {
    hint: "In-character do/don't constraints (e.g. stay playful, never break character).",
    guideSlug: "personality",
  },
  jailbreakResistance: {
    hint: "Meta and out-of-character guardrails, separate from personality rules.",
    guideSlug: "advanced",
  },
  startingSituation: {
    hint: "Used once when a new chat starts to seed live context. Not repeated every message.",
    guideSlug: "starting-situation",
  },
  exampleDialogues: {
    hint: "Optional few-shot examples using User: and Character: prefixes.",
    guideSlug: "dialogues",
  },
  lorebook: {
    hint: "Keyword-triggered world facts injected when users mention matching triggers. Entry title and content support {{user}} and {{char}} (resolved when triggered in chat).",
    guideSlug: "advanced",
  },
  worldInformation: {
    hint: "Always-on setting bible injected into every message.",
    guideSlug: "advanced",
  },
  characterRelationships: {
    hint: "NPCs, factions, and connections relevant to this character.",
    guideSlug: "advanced",
  },
  authorsNotes: {
    hint: "Creator-only steering hints for the AI. Not shown to players as UI.",
    guideSlug: "advanced",
  },
  imageGenPrompt: {
    hint: "Optional prompt for AI cover generation only—not injected into chat.",
    guideSlug: "advanced",
  },
  visibility: {
    hint: "Private for drafts, unlisted for link-only sharing, public for Discover.",
    guideSlug: "publishing",
  },
  tags: {
    hint: "Up to 10 lowercase tags, 30 characters each. Helps users find your character.",
    guideSlug: "publishing",
  },
};

export function getFieldGuideHref(key: CharacterFieldHintKey): string | undefined {
  const slug = CHARACTER_FIELD_HINTS[key].guideSlug;
  if (slug === undefined) return undefined;
  return guideCharacterCreationPath(slug || undefined);
}
