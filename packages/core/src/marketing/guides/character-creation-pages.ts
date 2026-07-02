import type { GuidePage } from "./types";

const LAST_UPDATED = "July 1, 2026";

export const CHARACTER_CREATION_GUIDE_ID = "character-creation";
export const CHARACTER_CREATION_BASE_PATH = "/guides/character-creation";
export const CHARACTER_CREATION_LAST_UPDATED = LAST_UPDATED;

export const CHARACTER_CREATION_PAGES: GuidePage[] = [
  {
    slug: "",
    title: "Getting started",
    description:
      "Learn how to create compelling AI characters on Kawaii Candy—from identity and cover art to personality, starting situation, conversation hooks, advanced settings, and publishing.",
    sections: [
      {
        id: "overview",
        title: "What makes a great character",
        paragraphs: [
          "A strong character has a clear identity (name, description, cover image), a distinct personality in the system prompt, optional behavior rules, a starting situation that seeds the opening scene, conversation hooks such as example dialogues and opening messages, and optional advanced settings like a lorebook and world information.",
          "Use the create form sections in order: Identity → Personality → Starting situation → Conversation → Advanced settings → Publish. You can save as private first and iterate before going public.",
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
          "Set a starting situation—the opening scene used once to seed live context when a new chat begins.",
          "Optional: few-shot example dialogues and opening messages for stronger first impressions.",
          "Optional: lorebook entries, world information, and other advanced fields.",
          "Set visibility and tags, then publish when ready.",
        ],
      },
      {
        id: "field-limits",
        title: "Field limits",
        paragraphs: [
          "The form enforces character limits to keep prompts within model context budgets. Counts below are maximum characters unless noted.",
        ],
        bullets: [
          "Name — 100 characters",
          "Description — 1,000 characters",
          "System prompt — 8,000 characters",
          "Behavior rules — 4,000 characters",
          "Starting situation — 4,000 characters",
          "Example dialogues — 4,000 characters",
          "Opening messages — 4,000 characters",
          "World information — 8,000 characters",
          "Character relationships — 4,000 characters",
          "Author's notes — 4,000 characters",
          "Jailbreak resistance — 2,000 characters",
          "Image generation prompt — 2,000 characters",
          "Tags — up to 10 tags, 30 characters each (stored lowercase)",
          "Lorebook — up to 50 entries per character (see Advanced settings guide)",
        ],
      },
      {
        id: "variables",
        title: "Template variables",
        paragraphs: [
          "You can use {{tokens}} in description, system prompt, rules, starting situation, example dialogues, opening messages, world information, character relationships, author's notes, jailbreak resistance, image generation prompt, and lorebook entry title and content. Values are filled from your character and the user's active persona at chat time—not when you save the form.",
          "Trigger keywords in lorebook entries stay literal (matched on stored text before substitution). See the Variables reference page for the complete token list, substitution timing, and field matrix.",
        ],
      },
      {
        id: "related-guides",
        title: "Related guides",
        bullets: [
          "Starting situation — one-time seed vs opening messages and system prompt",
          "Advanced settings — lorebook, world info, and creator-only prompt fields",
          "Chat memory — how per-conversation auto memory works alongside your character fields",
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
          "Write in third person or as directed instructions. Include tone, speech patterns, motivations, and boundaries. Maximum 8,000 characters.",
          "Personality defines who the character is. The Starting situation page (next in this guide) covers where and when the story begins—keep backstory here and situational framing there.",
        ],
        bullets: [
          "Be specific: traits, quirks, and how they react under stress.",
          "Avoid contradicting the public description—users read both.",
          "Use {{user}} and {{char}} when you want the model to address the player and character by name dynamically.",
          "On the public character profile, {{user}} previews as \"You\" because no persona is selected. Live chat uses the player's active persona name.",
        ],
      },
      {
        id: "rules",
        title: "Behavior rules",
        paragraphs: [
          "Rules are do/don't constraints injected into the system message at chat time. Use them for hard boundaries the model must respect. Maximum 4,000 characters.",
          "On the create form, rules live inside a collapsible \"Behavior rules (optional)\" accordion under Personality.",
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
    slug: "starting-situation",
    title: "Starting situation",
    description:
      "Set the opening scene used once when a new chat is created to seed live Current Context—distinct from personality and opening messages.",
    sections: [
      {
        id: "what-is-starting-situation",
        title: "What starting situation is",
        paragraphs: [
          "Starting situation describes the opening scene or situation when a user starts chatting with your character. It is used once at chat creation to seed per-chat Current Context (location, mood, relationship, and similar live state)—not re-injected on every message.",
          "As the story evolves, Current Context updates automatically after each assistant reply. Users can also edit context fields in chat settings. Maximum 4,000 characters. On the create form, starting situation lives in an optional collapsed section under Personality & chat.",
        ],
      },
      {
        id: "starting-situation-vs-other-fields",
        title: "Starting situation vs other fields",
        bullets: [
          "Starting situation vs opening messages — Starting situation is the setting (where, when, what is happening). Opening messages are what the character says or does first.",
          "Starting situation vs system prompt — System prompt is personality and backstory. Starting situation is situational framing for the opening beat.",
          "Starting situation vs description — Description is public marketing copy on Discover. Starting situation is private context used to bootstrap live scene state.",
          "Starting situation vs lorebook — Lorebook entries are stable keyword-triggered facts. Starting situation seeds dynamic scene state that changes as the chat progresses.",
        ],
      },
      {
        id: "variables",
        title: "Variables in starting situation",
        paragraphs: [
          "{{char}} resolves to your character's name. {{user}} resolves to the player's active persona name (or \"You\" in previews before a persona is selected).",
          "At chat creation, the platform stores a resolved snapshot of this text for the Opening setup reference panel in chat memory—not the raw template with placeholders.",
          "Example: You meet {{char}} at a moonlit candy shop. {{user}} has just arrived from the city, and the air smells like sugar and rain.",
        ],
      },
      {
        id: "tips",
        title: "Tips",
        bullets: [
          "Keep starting situation concise—one or two vivid paragraphs often suffice.",
          "Pair a strong starting situation with compelling opening messages so users see both context and voice.",
          "Avoid duplicating long backstory already in the system prompt.",
          "Use starting situation to anchor location, time, relationship dynamic, or immediate tension.",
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
          "Use User: and Character: prefixes on each line. Each exchange should demonstrate tone, pacing, and how the character addresses the player.",
          "Assistant: still works for legacy characters, but Character: is the preferred prefix.",
          "Examples are prepended to chat requests as few-shot messages, so quality matters more than quantity—one or two strong exchanges often suffice. Maximum 4,000 characters.",
        ],
      },
      {
        id: "example",
        title: "Example",
        paragraphs: [
          "User: Hey, who are you?\nCharacter: I'm Luna, a rogue mage from the northern wastes.\nUser: Tell me about your magic.\nCharacter: *leans in* Fire and shadow—nothing subtle.",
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
          "For multiple messages, separate paragraphs with a blank line, or use Character: / User: prefixes. Maximum 4,000 characters.",
          "Opening messages are what the character says or does first. Starting situation (see the Starting situation guide) sets the situational backdrop—the two work best together.",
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
    slug: "advanced",
    title: "Advanced settings",
    description:
      "Optional lorebook, world information, and creator-only fields that shape how the AI understands your character's world.",
    sections: [
      {
        id: "overview",
        title: "Overview",
        paragraphs: [
          "Advanced settings are optional. Most characters work well with identity, personality, starting situation, and conversation fields alone. Use this section when you need deeper world-building, keyword-triggered lore, or creator-only steering hints.",
          "On the form, advanced fields live in a single accordion section below Conversation.",
        ],
      },
      {
        id: "lorebook",
        title: "Lorebook",
        paragraphs: [
          "Lore entries inject world knowledge when a user's message matches trigger keywords. Matched entries appear in the AI context as [Triggered Lore]. Up to three entries can match per message, sorted by priority.",
          "Keyword matching uses word boundaries for single-word triggers and substring matching for multi-word phrases. Keywords are matched on stored text before {{variables}} are resolved.",
          "Entry title and content support {{variables}} such as {{user}} and {{char}}—resolved when the entry triggers in chat. Example content: {{char}} owes {{user}} a favor from last winter.",
        ],
        bullets: [
          "Title — short label (max 200 characters)",
          "Category — location, character, item, world_rule, organization, or other",
          "Priority — low, medium, or high (higher priority wins when multiple entries match)",
          "Triggers — comma-separated keywords (up to 20, each max 100 characters)",
          "Content — the lore text injected when triggered (max 2,000 characters)",
          "Add entry — create a blank manual entry",
          "Generate from character — AI drafts entries from name, description, system prompt, starting situation, and rules",
          "Limits — up to 50 entries per character",
          "Saving — lorebook is stored via a separate API call after the main character create or update succeeds. On create, generate uses a draft endpoint before the character ID exists.",
        ],
      },
      {
        id: "world-information",
        title: "World information",
        paragraphs: [
          "A persistent world bible or setting document always injected as [World Information]. Use for geography, magic systems, technology level, or era details that should stay in context. Maximum 8,000 characters. Supports {{variables}}.",
        ],
      },
      {
        id: "character-relationships",
        title: "Character relationships",
        paragraphs: [
          "Describe connections to other characters, factions, or NPCs. Injected as [Character Relationships]. Maximum 4,000 characters. Supports {{variables}}.",
        ],
      },
      {
        id: "authors-notes",
        title: "Author's notes",
        paragraphs: [
          "Creator-only steering hints for the AI—injected as [Author Notes]. Not shown to players as a separate UI panel. Use for tone reminders, plot direction, or meta instructions. Maximum 4,000 characters. Supports {{variables}}.",
        ],
      },
      {
        id: "jailbreak-resistance",
        title: "Jailbreak resistance",
        paragraphs: [
          "Integrity and out-of-character guardrails injected as [Character Integrity]. Use for instructions like staying in character or refusing meta requests. Maximum 2,000 characters. Supports {{variables}}.",
        ],
      },
      {
        id: "image-generation-prompt",
        title: "Image generation prompt",
        paragraphs: [
          "Optional prompt used when generating a cover avatar with AI in the Identity section. If left blank, the generator builds a prompt from character name and description. Maximum 2,000 characters. Supports {{variables}}.",
          "This field is for cover image generation only—it is not injected into live chat context.",
        ],
      },
      {
        id: "prompt-mapping",
        title: "How fields reach the AI",
        paragraphs: [
          "When a user chats, character fields are assembled into labeled prompt sections. The mapping below shows how your advanced settings appear in context.",
        ],
        bullets: [
          "Starting situation → seeds [Current Context] once at chat creation (not repeated each message)",
          "World information → [World Information]",
          "Character relationships → [Character Relationships]",
          "Author's notes → [Author Notes]",
          "Jailbreak resistance → [Character Integrity]",
          "Lorebook (when keywords match) → [Triggered Lore]",
          "Per-chat live context (world state + character memory) → [Current Context] each message",
          "Per-chat auto memory (summary, pinned facts, timeline, etc.) → [Conversation Summary], [Pinned Memories], and related blocks — see the Chat memory guide",
        ],
      },
    ],
  },
  {
    slug: "memory",
    title: "Chat memory",
    description:
      "How per-conversation auto memory works alongside your character fields, lorebook, and user overrides.",
    sections: [
      {
        id: "hybrid-model",
        title: "Hybrid memory model",
        paragraphs: [
          "Kawaii Candy uses a hybrid memory system. As a creator, you control lorebook entries, starting situation, world information, and other character fields. During chat, the platform seeds live Current Context once, then updates it after each reply, and allows users to add manual overrides.",
          "These layers work together—lorebook provides curated, keyword-triggered stable facts; starting situation bootstraps the opening scene; Current Context tracks live location, mood, and relationship state; custom memory lets the user pin notes the AI should always remember.",
        ],
        bullets: [
          "Creator-controlled — lorebook (keyword-triggered stable facts), starting situation (one-time seed), world info, relationships, author's notes, jailbreak resistance",
          "Per-chat live context — Current Context merges world state and character memory; updated after each assistant reply and editable in chat settings",
          "Per-chat auto memory — rolling summary, pinned facts, timeline events, semantic recall of related past facts",
          "User override — custom memory textarea in chat settings (max 5,000 characters)",
        ],
      },
      {
        id: "when-memory-updates",
        title: "When memory updates",
        paragraphs: [
          "Auto memory is maintained after each assistant reply—not when the user sends a message. Extraction, summarization, and embedding run in the background after the character responds.",
          "Users can view memory in chat settings under the Context tab.",
        ],
      },
      {
        id: "context-tab",
        title: "Context tab panels",
        paragraphs: [
          "The Context tab shows memory health stats (pinned count, timeline count, summary length, last updated) and structured memory panels.",
        ],
        bullets: [
          "Current context — editable live scene fields: location, time of day, mood, active goal; plus read-only relationship and emotional state (saved on blur for world fields)",
          "Opening setup (reference) — read-only snapshot of the resolved starting situation used when this chat was created (legacy chats may still show placeholders until viewed with a persona)",
          "Pinned memories — read-only list of high-confidence facts with category and source badges; creator-authored pins can include {{variables}} and resolve when injected into the model context",
          "Timeline — read-only chronological events from the conversation",
          "Character memory details — read-only speech notes and shared experiences when present",
          "Conversation summary — read-only rolling summary when one exists",
        ],
      },
      {
        id: "actions",
        title: "Memory actions",
        bullets: [
          "Rebuild summary — regenerate the rolling summary from recent messages",
          "Reseed current context — rebuild live scene state from the opening setup snapshot and first opening messages",
          "Import custom memory — migrate legacy custom memory text into the new auto memory system",
          "Clear auto memory — remove extracted summary, pinned facts, timeline, character memory, and embeddings for this chat (does not clear lorebook or character fields)",
        ],
      },
      {
        id: "custom-memory",
        title: "Custom memory override",
        paragraphs: [
          "Below the memory panels, an \"Advanced override (custom memory)\" accordion lets users type manual notes the AI should always remember. Maximum 5,000 characters. Supports {{variables}} like other chat settings fields.",
          "Custom memory is always included in context alongside auto memory and character fields.",
        ],
      },
      {
        id: "lorebook-vs-auto",
        title: "Lorebook vs auto memory",
        paragraphs: [
          "Lorebook entries are creator-defined and trigger on keywords in user messages—they do not change based on conversation history.",
          "Auto memory is extracted per chat from what actually happened—promises made, preferences learned, relationship shifts, and plot beats.",
          "Use lorebook for stable world facts (\"The Silver District is lawless\"). Auto memory handles dynamic story state (\"The user promised to return tomorrow\").",
        ],
      },
      {
        id: "semantic-recall",
        title: "Semantic recall",
        paragraphs: [
          "When vector search is available, the platform can retrieve semantically similar past facts from earlier in the conversation—not just keyword matches. If vector search is unavailable, retrieval falls back to keyword matching.",
          "Creators do not configure this per character; it runs automatically as part of the memory system.",
        ],
      },
    ],
  },
  {
    slug: "variables",
    title: "Variables reference",
    description:
      "Complete reference for {{template}} variables used in character fields and per-chat settings. Tokens are substituted at chat send time.",
    sections: [],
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
          "Add up to 10 lowercase tags to help users find your character. Use genre, tone, or setting keywords. Each tag can be up to 30 characters. Tags are normalized to lowercase when added.",
        ],
      },
      {
        id: "cover",
        title: "Cover image",
        paragraphs: [
          "Cards use a 3:4 portrait crop. Upload JPEG, PNG, or WebP (max 2MB) on the Upload tab, or generate an avatar on the Generate with AI tab if your plan includes image models.",
          "AI generation lets you pick an image model (credit cost shown per model), optionally enter a custom prompt, or leave the prompt blank to use the Image generation prompt from Advanced settings (or auto-build from name and description). {{variables}} in that prompt resolve at generate time with {{user}} as \"You\".",
          "The optional Image generation prompt field in Advanced settings pre-fills the Generate tab when the inline prompt is empty.",
        ],
      },
      {
        id: "create-and-edit",
        title: "Create and edit flow",
        bullets: [
          "On create, you can upload or generate a cover before submitting; the image uploads after the character record is created.",
          "On edit, changing the cover uploads immediately when you save if a new file was selected.",
          "Lorebook entries save via a separate API call after the main character create or update—add entries in the form before submitting.",
          "Save as private while iterating, then switch to public or unlisted when ready.",
        ],
      },
    ],
  },
];

export function getCharacterCreationPage(slug: string): GuidePage | undefined {
  const normalized = slug.replace(/^\/+|\/+$/g, "");
  const alias = normalized === "scenario" ? "starting-situation" : normalized;
  return CHARACTER_CREATION_PAGES.find((page) => page.slug === alias);
}

export function getCharacterCreationPagePath(slug: string): string {
  if (!slug) return CHARACTER_CREATION_BASE_PATH;
  return `${CHARACTER_CREATION_BASE_PATH}/${slug}`;
}
