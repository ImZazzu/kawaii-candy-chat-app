import { test, expect } from "vitest";
import { DEFAULT_PLATFORM_CORE_PROMPT } from "@/lib/chat/platform-prompt";
import { buildChatMessages } from "@/lib/chat/prompt-builder";
import { buildVariableContext } from "@/lib/chat/variables";

const baseBot = {
  name: "Luna",
  description: "A rogue mage",
  systemPrompt: "You are Luna, witty and mysterious.",
  rules: "Never break the fourth wall.",
  exampleDialogues: "User: Hi\nAssistant: Greetings, traveler.",
};

test("platform core appears before bot systemPrompt", () => {
  const messages = buildChatMessages({
    bot: baseBot,
    history: [],
    userMessage: "Hello",
    corePrompt: "PLATFORM RULES HERE",
  });

  expect(messages[0].role).toBe("system");
  const system = messages[0].content;
  expect(system.indexOf("PLATFORM RULES HERE")).toBeLessThan(system.indexOf(baseBot.systemPrompt));
});

test("includes name, description, and rules in system message", () => {
  const messages = buildChatMessages({
    bot: baseBot,
    history: [],
    userMessage: "Hello",
    corePrompt: DEFAULT_PLATFORM_CORE_PROMPT,
  });

  const system = messages[0].content;
  expect(system).toContain("Name: Luna");
  expect(system).toContain("Description: A rogue mage");
  expect(system).toContain("[Behavior Rules]");
  expect(system).toContain("Never break the fourth wall.");
});

test("omits behavior rules section when empty", () => {
  const messages = buildChatMessages({
    bot: { ...baseBot, rules: "" },
    history: [],
    userMessage: "Hello",
    corePrompt: DEFAULT_PLATFORM_CORE_PROMPT,
  });

  expect(messages[0].content).not.toContain("[Behavior Rules]");
});

test("uses em dash for missing description", () => {
  const messages = buildChatMessages({
    bot: { ...baseBot, description: null },
    history: [],
    userMessage: "Hello",
    corePrompt: DEFAULT_PLATFORM_CORE_PROMPT,
  });

  expect(messages[0].content).toContain("Description: —");
});

test("injects sfw guardrail after platform core prompt", () => {
  const messages = buildChatMessages({
    bot: baseBot,
    history: [],
    userMessage: "Hello",
    corePrompt: "PLATFORM RULES HERE",
    sfwGuardrail: "Keep responses strictly SFW.",
  });

  const system = messages[0].content;
  expect(system.indexOf("PLATFORM RULES HERE")).toBeLessThan(system.indexOf("[SFW CONTENT POLICY]"));
  expect(system).toContain("Keep responses strictly SFW.");
  expect(system.indexOf("[SFW CONTENT POLICY]")).toBeLessThan(system.indexOf("[CHARACTER]"));
});

test("injects custom memory and prompt into system message", () => {
  const messages = buildChatMessages({
    bot: baseBot,
    history: [],
    userMessage: "Hello",
    corePrompt: DEFAULT_PLATFORM_CORE_PROMPT,
    customMemory: "User's name is Alex.",
    customPrompt: "Speak formally.",
  });

  const system = messages[0].content;
  expect(system).toContain("[Conversation Memory]");
  expect(system).toContain("User's name is Alex.");
  expect(system).toContain("[Conversation Instructions]");
  expect(system).toContain("Speak formally.");
});

test("message order is system, examples, history, current user", () => {
  const messages = buildChatMessages({
    bot: baseBot,
    history: [
      { role: "user", content: "Previous question" },
      { role: "assistant", content: "Previous answer" },
    ],
    userMessage: "New message",
    corePrompt: DEFAULT_PLATFORM_CORE_PROMPT,
  });

  expect(messages[0].role).toBe("system");
  expect(messages[1]).toEqual({ role: "user", content: "Hi" });
  expect(messages[2]).toEqual({ role: "assistant", content: "Greetings, traveler." });
  expect(messages[3]).toEqual({ role: "user", content: "Previous question" });
  expect(messages[4]).toEqual({ role: "assistant", content: "Previous answer" });
  expect(messages[5]).toEqual({ role: "user", content: "New message" });
});

test("injects user persona before character section", () => {
  const messages = buildChatMessages({
    bot: baseBot,
    history: [],
    userMessage: "Hello",
    corePrompt: "PLATFORM RULES HERE",
    userPersona: {
      name: "Kai",
      appearance: "Tall with silver hair",
      personality: "Curious and brave",
      background: "A wandering scholar",
      speakingStyle: "Formal",
    },
  });

  const system = messages[0].content;
  expect(system.indexOf("[USER PERSONA]")).toBeLessThan(system.indexOf("[CHARACTER]"));
  expect(system).toContain("Name: Kai");
  expect(system).toContain("Appearance: Tall with silver hair");
  expect(system).toContain("Background: A wandering scholar");
  expect(system).toContain("Speaking style: Formal");
});

test("resolves {{char}} in system prompt at inference time", () => {
  const variableContext = buildVariableContext({
    bot: { ...baseBot, systemPrompt: "You are {{char}}, always introduce yourself as {{char}}." },
    persona: {
      name: "Kai",
      appearance: "Tall",
      personality: "Brave",
    },
  });

  const messages = buildChatMessages({
    bot: { ...baseBot, systemPrompt: "You are {{char}}, always introduce yourself as {{char}}." },
    history: [],
    userMessage: "Hello",
    corePrompt: DEFAULT_PLATFORM_CORE_PROMPT,
    userPersona: {
      name: "Kai",
      appearance: "Tall",
      personality: "Brave",
    },
    variableContext,
  });

  expect(messages[0].content).toContain("You are Luna, always introduce yourself as Luna.");
});

test("omits user persona section when not provided", () => {
  const messages = buildChatMessages({
    bot: baseBot,
    history: [],
    userMessage: "Hello",
    corePrompt: DEFAULT_PLATFORM_CORE_PROMPT,
  });

  expect(messages[0].content).not.toContain("[USER PERSONA]");
});
