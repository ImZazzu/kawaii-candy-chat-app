import { test, expect } from "vitest";
import { buildContextWithinBudget, ContextBudgetExceededError } from "@/lib/chat/context-budget";

const bot = {
  name: "Test Bot",
  description: "A test character",
  systemPrompt: "You are helpful.",
  rules: "",
  exampleDialogues: "",
};

test("buildContextWithinBudget trims history under normal conditions", () => {
  const history = Array.from({ length: 20 }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `Line ${i}: ${"word ".repeat(40)}`,
  }));

  const result = buildContextWithinBudget({
    bot,
    history,
    userMessage: "Hello",
    corePrompt: "Core platform prompt",
    responseReserveTokens: 256,
    effectiveBudget: 500,
  });

  expect(result.history.length).toBeLessThan(history.length);
  expect(result.degradationStage).toBe(1);
});

test("buildContextWithinBudget throws when prompt cannot fit after degradation", () => {
  expect(() =>
    buildContextWithinBudget({
      bot: {
        ...bot,
        exampleDialogues: `User: ${"a".repeat(2000)}\nAssistant: ${"b".repeat(2000)}`,
      },
      history: [],
      userMessage: "x".repeat(5000),
      corePrompt: "z".repeat(5000),
      customMemory: "m".repeat(5000),
      customPrompt: "p".repeat(5000),
      responseReserveTokens: 2048,
      effectiveBudget: 50,
    })
  ).toThrow(ContextBudgetExceededError);
});

test("buildContextWithinBudget counts persona tokens in system prompt", () => {
  const result = buildContextWithinBudget({
    bot,
    history: [],
    userMessage: "Hello",
    corePrompt: "Core platform prompt",
    userPersona: {
      name: "Kai",
      appearance: "Tall",
      personality: "Brave",
    },
    responseReserveTokens: 256,
    effectiveBudget: 5000,
  });

  expect(result.userPersona?.name).toBe("Kai");
  expect(result.degradationStage).toBe(1);
});
