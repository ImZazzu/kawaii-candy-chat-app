import type { GuidePage } from "./types";

const LAST_UPDATED = "June 21, 2026";

export const CHARACTER_CREATION_GUIDE_ID = "character-creation";
export const CHARACTER_CREATION_BASE_PATH = "/guides/character-creation";
export const CHARACTER_CREATION_LAST_UPDATED = LAST_UPDATED;

export const CHARACTER_CREATION_PAGES: GuidePage[] = [
  {
    slug: "",
    title: "Getting started",
    description:
      "Learn how to create compelling AI characters on Kawaii Candy—from identity and cover art to personality, conversation hooks, and publishing.",
    sections: [
      {
        id: "overview",
        title: "What makes a great character",
        paragraphs: [
          "A strong character has a clear identity (name, description, cover image), a distinct personality in the system prompt, optional behavior rules, and conversation hooks such as example dialogues and opening messages.",
          "Use the create form sections in order: Identity → Personality → Conversation → Publish. You can save as private first and iterate before going public.",
        ],
      },
      {
        id: "workflow",
        title: "Recommended workflow",
        bullets: [
          "Start with a name and short description users will see on Discover.",
          "Upload or generate a portrait cover image (3:4 aspect ratio on cards).",
          "Write the system prompt as the character's core personality and backstory.",
          "Add behavior rules for do/don't constraints the AI must follow.",
          "Optional: few-shot example dialogues and opening messages for stronger first impressions.",
          "Set visibility and tags, then publish when ready.",
        ],
      },
      {
        id: "variables",
        title: "Template variables",
        paragraphs: [
          "You can use {{tokens}} in description, system prompt, rules, example dialogues, and opening messages. Values are filled from your character and the user's active persona at chat time—not when you save the form.",
          "See the Variables reference page for the complete list and field matrix.",
        ],
      },
    ],
  },
  {
    slug: "personality",
    title: "Personality & rules",
    description:
      "Write effective system prompts and behavior rules so your character stays consistent in every chat.",
    sections: [
      {
        id: "system-prompt",
        title: "System prompt",
        paragraphs: [
          "The system prompt is the character's personality and backstory. It is combined with name, description, and rules when building the AI context for each message.",
          "Write in third person or as directed instructions. Include tone, speech patterns, motivations, and boundaries.",
        ],
        bullets: [
          "Be specific: traits, quirks, and how they react under stress.",
          "Avoid contradicting the public description—users read both.",
          "Use {{user}} and {{char}} when you want the model to address the player and character by name dynamically.",
        ],
      },
      {
        id: "rules",
        title: "Behavior rules",
        paragraphs: [
          "Rules are do/don't constraints injected into the system message at chat time. Use them for hard boundaries the model must respect.",
        ],
        bullets: [
          "Keep rules short and imperative: \"Never break character\" / \"Do not mention being an AI\".",
          "Separate rules from flavor text in the system prompt.",
          "Rules support the same {{variables}} as the system prompt.",
        ],
      },
    ],
  },
  {
    slug: "dialogues",
    title: "Example dialogues",
    description:
      "Format few-shot examples that teach your character's voice before the live conversation starts.",
    sections: [
      {
        id: "format",
        title: "Line format",
        paragraphs: [
          "Use User: and Assistant: prefixes on each line. Each exchange should demonstrate tone, pacing, and how the character addresses the player.",
          "Examples are prepended to chat requests as few-shot messages, so quality matters more than quantity—one or two strong exchanges often suffice.",
        ],
      },
      {
        id: "example",
        title: "Example",
        paragraphs: [
          "User: Hey, who are you?\nAssistant: I'm Luna, a rogue mage from the northern wastes.\nUser: Tell me about your magic.\nAssistant: *leans in* Fire and shadow—nothing subtle.",
        ],
      },
    ],
  },
  {
    slug: "greetings",
    title: "Opening messages",
    description:
      "Craft the first messages users see when they start a new chat with your character.",
    sections: [
      {
        id: "basics",
        title: "Basics",
        paragraphs: [
          "Opening messages appear automatically when someone starts a new chat. Plain text is treated as the character speaking.",
          "For multiple messages, separate paragraphs with a blank line, or use Assistant: / User: prefixes.",
        ],
      },
      {
        id: "variables",
        title: "Variables in greetings",
        paragraphs: [
          "{{char}} resolves to your character's name. {{user}} resolves to the player's active persona name (or \"You\" in previews before a persona is selected).",
          "Use variables to personalize greetings without hardcoding names.",
        ],
      },
    ],
  },
  {
    slug: "variables",
    title: "Variables reference",
    description:
      "Complete reference for {{template}} variables used in character fields and per-chat settings. Tokens are substituted at chat send time.",
    sections: [
      {
        id: "overview",
        title: "How substitution works",
        paragraphs: [
          "Placeholders use double curly braces: {{char}}, {{user}}, {{persona_pronouns}}, and so on.",
          "Substitution runs when a message is sent—not when you save the character form. Unknown tokens are left unchanged in the text.",
          "Live chat requires an active persona; opening-message previews use a fallback where {{user}} becomes \"You\" if no persona is selected.",
        ],
      },
    ],
  },
  {
    slug: "publishing",
    title: "Publishing",
    description: "Visibility, tags, and cover image tips for Discover and your profile.",
    sections: [
      {
        id: "visibility",
        title: "Visibility",
        bullets: [
          "Private — only you can chat; good for drafts.",
          "Unlisted — anyone with the link can chat; not shown on Discover.",
          "Public — listed on Discover and searchable by tags.",
        ],
      },
      {
        id: "tags",
        title: "Tags",
        paragraphs: [
          "Add up to 10 lowercase tags to help users find your character. Use genre, tone, or setting keywords.",
        ],
      },
      {
        id: "cover",
        title: "Cover image",
        paragraphs: [
          "Cards use a 3:4 portrait crop. Upload JPEG, PNG, or WebP (max 2MB), or generate an avatar with AI if your plan includes image models.",
        ],
      },
    ],
  },
];

export function getCharacterCreationPage(slug: string): GuidePage | undefined {
  const normalized = slug.replace(/^\/+|\/+$/g, "");
  return CHARACTER_CREATION_PAGES.find((page) => page.slug === normalized);
}

export function getCharacterCreationPagePath(slug: string): string {
  if (!slug) return CHARACTER_CREATION_BASE_PATH;
  return `${CHARACTER_CREATION_BASE_PATH}/${slug}`;
}
