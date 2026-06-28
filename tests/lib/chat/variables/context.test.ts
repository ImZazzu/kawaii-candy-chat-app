import { test, expect } from "vitest";
import { buildVariableContext } from "@/lib/chat/variables/context";
import { PersonaRequiredError } from "@/lib/chat/variables/errors";

const bot = {
  name: "Luna",
  description: "A rogue mage",
  systemPrompt: "You are mysterious.",
  rules: "Stay in character.",
  exampleDialogues: "",
};

const persona = {
  name: "Kai Morgan",
  appearance: "Silver hair",
  personality: "Curious",
  background: "Scholar",
  speakingStyle: "Formal",
  pronouns: "they/them",
};

test("maps bot and persona fields to variable context", () => {
  const context = buildVariableContext({ bot, persona });

  expect(context.char).toBe("Luna");
  expect(context.user).toBe("Kai Morgan");
  expect(context.user_first_name).toBe("Kai");
  expect(context.char_description).toBe("A rogue mage");
  expect(context.char_personality).toBe("You are mysterious.");
  expect(context.char_rules).toBe("Stay in character.");
  expect(context.persona_appearance).toBe("Silver hair");
  expect(context.persona_pronouns).toBe("they/them");
});

test("uses empty strings for optional persona fields", () => {
  const context = buildVariableContext({
    bot: { ...bot, description: null },
    persona: {
      name: "Alex",
      appearance: "Short",
      personality: "Calm",
    },
  });

  expect(context.char_description).toBe("");
  expect(context.persona_background).toBe("");
  expect(context.persona_speaking_style).toBe("");
  expect(context.persona_pronouns).toBe("");
});

test("throws PersonaRequiredError when persona name is missing", () => {
  expect(() =>
    buildVariableContext({
      bot,
      persona: { name: "  ", appearance: "x", personality: "y" },
    })
  ).toThrow(PersonaRequiredError);
});
