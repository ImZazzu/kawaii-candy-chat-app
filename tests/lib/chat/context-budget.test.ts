import { test, expect } from "vitest";
import { buildContextWithinBudget, ContextBudgetExceededError } from "@kawaii/core/chat/context-budget";
import { buildVariableContext } from "@kawaii/core/chat/variables";

const character = {
  name: "Test Bot",
  description: "A test character",
  systemPrompt: "You are helpful.",
  rules: "",
  exampleDialogues: "",
};

const defaultContext = buildVariableContext({
  character,
  persona: { name: "Test User", appearance: "Average", personality: "Friendly" },
});

function withContext(
  input: Omit<Parameters<typeof buildContextWithinBudget>[0], "variableContext">
) {
  return buildContextWithinBudget({ ...input, variableContext: defaultContext });
}

test("buildContextWithinBudget trims history under normal conditions", () => {
  const history = Array.from({ length: 20 }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `Line ${i}: ${"word ".repeat(40)}`,
  }));

  const result = withContext({
    character,
    history,
    userMessage: "Hello",
    corePrompt: "Core platform prompt",
    responseReserveTokens: 256,
    effectiveBudget: 500,
    recentMessageTokenBudget: 400,
  });

  expect(result.history.length).toBeLessThan(history.length);
  expect(result.degradationStage).toBe(1);
});

test("buildContextWithinBudget throws when prompt cannot fit after degradation", () => {
  expect(() =>
    withContext({
      character: {
        ...character,
        exampleDialogues: `User: ${"a".repeat(2000)}\nCharacter: ${"b".repeat(2000)}`,
      },
      history: [],
      userMessage: "x".repeat(5000),
      corePrompt: "z".repeat(5000),
      customMemory: "m".repeat(5000),
      customPrompt: "p".repeat(5000),
      responseReserveTokens: 2048,
      effectiveBudget: 50,
      recentMessageTokenBudget: 0,
    })
  ).toThrow(ContextBudgetExceededError);
});

test("buildContextWithinBudget counts persona tokens in system prompt", () => {
  const userPersona = {
    name: "Kai",
    appearance: "Tall",
    personality: "Brave",
  };

  const result = buildContextWithinBudget({
    character,
    history: [],
    userMessage: "Hello",
    corePrompt: "Core platform prompt",
    userPersona,
    responseReserveTokens: 256,
    effectiveBudget: 5000,
    recentMessageTokenBudget: 4000,
    variableContext: buildVariableContext({ character, persona: userPersona }),
  });

  expect(result.userPersona?.name).toBe("Kai");
  expect(result.degradationStage).toBe(1);
});

test("buildContextWithinBudget caps history to recentMessageTokenBudget", () => {
  const history = Array.from({ length: 30 }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `Line ${i}: ${"word ".repeat(30)}`,
  }));

  const result = withContext({
    character,
    history,
    userMessage: "Hi",
    corePrompt: "Short core",
    responseReserveTokens: 128,
    effectiveBudget: 20_000,
    recentMessageTokenBudget: 200,
  });

  expect(result.history.length).toBeLessThan(history.length);
  expect(result.degradedSections).toEqual([]);
});
