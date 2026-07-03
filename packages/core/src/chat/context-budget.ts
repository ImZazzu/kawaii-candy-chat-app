import {
  estimateMessageTokens,
  estimateMessagesTokens,
  estimateTokens,
  truncateTextToTokenBudget,
} from "./token-estimator";
import type { InferenceMessage } from "../ai-gateway/types";
import type { CharacterPromptInput } from "./prompt-builder";
import { buildSystemPromptText } from "./prompt-builder";
import { parseExampleDialoguesWithVariables } from "./parse-example-dialogues";
import {
  buildVariableContext,
  type VariableContext,
} from "./variables";
import {
  truncatePersonaForBudget,
  type UserPersonaPromptInput,
} from "../persona/prompt";
import type { AllocatedMemoryPrompt } from "../memory/types";
import { degradeMemoryPrompt, estimateAllocatedMemoryTokens } from "../memory/allocator";

export const CONTEXT_BUDGET_EXCEEDED =
  "This message cannot fit in the available context. Try lowering max reply tokens in chat settings, shortening custom memory, or choosing a model with a larger context window in admin.";

export class ContextBudgetExceededError extends Error {
  readonly code = "CONTEXT_BUDGET_EXCEEDED" as const;

  constructor(message = CONTEXT_BUDGET_EXCEEDED) {
    super(message);
    this.name = "ContextBudgetExceededError";
  }
}

export interface ContextBudgetInput {
  character: CharacterPromptInput;
  history: { role: string; content: string }[];
  userMessage: string;
  corePrompt: string;
  sfwGuardrail?: string | null;
  userPersona?: UserPersonaPromptInput | null;
  customMemory?: string | null;
  customPrompt?: string | null;
  memoryPrompt?: AllocatedMemoryPrompt | null;
  responseReserveTokens: number;
  effectiveBudget: number;
  recentMessageTokenBudget: number;
  variableContext: VariableContext;
}

export interface ContextBudgetResult {
  history: { role: string; content: string }[];
  userPersona: UserPersonaPromptInput | null;
  customMemory: string | null;
  customPrompt: string | null;
  memoryPrompt: AllocatedMemoryPrompt | null;
  examples: InferenceMessage[];
  degradationStage: number;
  degradedSections: string[];
}

export function trimHistoryToTokenBudget<T extends { role: string; content: string }>(
  messages: T[],
  historyBudget: number
): T[] {
  if (historyBudget <= 0 || messages.length === 0) return [];

  const kept: T[] = [];
  let used = 0;

  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const cost = estimateMessageTokens(msg);
    if (used + cost > historyBudget) break;
    kept.unshift(msg);
    used += cost;
  }

  return kept;
}

function totalReserved(
  input: Omit<ContextBudgetInput, "history" | "effectiveBudget" | "recentMessageTokenBudget"> & {
    examples: InferenceMessage[];
  }
): number {
  const systemPrompt = buildSystemPromptText({
    character: input.character,
    corePrompt: input.corePrompt,
    sfwGuardrail: input.sfwGuardrail,
    userPersona: input.userPersona,
    customMemory: input.customMemory,
    customPrompt: input.customPrompt,
    memoryPrompt: input.memoryPrompt,
    variableContext: input.variableContext,
  });

  return (
    estimateTokens(systemPrompt) +
    estimateMessagesTokens(input.examples) +
    estimateMessageTokens({ role: "user", content: input.userMessage })
  );
}

export function buildContextWithinBudget(input: ContextBudgetInput): ContextBudgetResult {
  let userPersona = input.userPersona ?? null;
  let customMemory = input.customMemory ?? null;
  let customPrompt = input.customPrompt ?? null;
  let memoryPrompt = input.memoryPrompt ?? null;
  let variableContext = input.variableContext;
  let examples = parseExampleDialoguesWithVariables(input.character.exampleDialogues, variableContext);
  let history = input.history;
  const degradedSections: string[] = [];

  const base = {
    character: input.character,
    userMessage: input.userMessage,
    corePrompt: input.corePrompt,
    sfwGuardrail: input.sfwGuardrail,
    responseReserveTokens: input.responseReserveTokens,
    variableContext,
  };

  function syncVariableContext() {
    if (!userPersona) return;
    variableContext = buildVariableContext({ character: input.character, persona: userPersona });
  }

  function reservedTotal() {
    return totalReserved({
      ...base,
      variableContext,
      userPersona,
      customMemory,
      customPrompt,
      memoryPrompt,
      examples,
    });
  }

  const initialReserved = reservedTotal();
  const historyBudget = Math.min(
    input.recentMessageTokenBudget,
    Math.max(0, input.effectiveBudget - initialReserved)
  );

  if (historyBudget > 0) {
    history = trimHistoryToTokenBudget(history, historyBudget);
    if (reservedTotal() <= input.effectiveBudget) {
      return {
        history,
        userPersona,
        customMemory,
        customPrompt,
        memoryPrompt,
        examples,
        degradationStage: 1,
        degradedSections,
      };
    }
  } else {
    history = [];
  }

  if (reservedTotal() <= input.effectiveBudget) {
    return {
      history,
      userPersona,
      customMemory,
      customPrompt,
      memoryPrompt,
      examples,
      degradationStage: history.length ? 1 : 2,
      degradedSections,
    };
  }

  let overflow = reservedTotal() - input.effectiveBudget;
  if (overflow > 0 && memoryPrompt) {
    const { allocated, degradedSections: memoryDegraded } = degradeMemoryPrompt(
      memoryPrompt,
      overflow
    );
    memoryPrompt = allocated;
    degradedSections.push(...memoryDegraded);
    overflow = reservedTotal() - input.effectiveBudget;
  }

  if (overflow <= 0) {
    return {
      history,
      userPersona,
      customMemory,
      customPrompt,
      memoryPrompt,
      examples,
      degradationStage: 2,
      degradedSections,
    };
  }

  overflow = reservedTotal() - input.effectiveBudget;

  if (customPrompt?.trim()) {
    const promptTokens = estimateTokens(customPrompt);
    const keepBudget = Math.max(0, promptTokens - overflow);
    customPrompt = truncateTextToTokenBudget(customPrompt, keepBudget) || null;
    degradedSections.push("customPrompt");
    overflow = reservedTotal() - input.effectiveBudget;
  }

  if (overflow > 0 && customMemory?.trim()) {
    const memoryTokens = estimateTokens(customMemory);
    const keepBudget = Math.max(0, memoryTokens - overflow);
    customMemory = truncateTextToTokenBudget(customMemory, keepBudget) || null;
    degradedSections.push("customMemory");
    overflow = reservedTotal() - input.effectiveBudget;
  }

  if (overflow > 0 && userPersona) {
    userPersona = truncatePersonaForBudget(userPersona, overflow, estimateTokens);
    syncVariableContext();
    examples = parseExampleDialoguesWithVariables(input.character.exampleDialogues, variableContext);
    degradedSections.push("persona");
    overflow = reservedTotal() - input.effectiveBudget;
  }

  if (overflow <= 0) {
    return {
      history,
      userPersona,
      customMemory,
      customPrompt,
      memoryPrompt,
      examples,
      degradationStage: 3,
      degradedSections,
    };
  }

  while (examples.length > 0 && reservedTotal() > input.effectiveBudget) {
    examples = examples.slice(2);
    degradedSections.push("examples");
  }

  if (reservedTotal() <= input.effectiveBudget) {
    return {
      history,
      userPersona,
      customMemory,
      customPrompt,
      memoryPrompt,
      examples,
      degradationStage: 4,
      degradedSections,
    };
  }

  throw new ContextBudgetExceededError();
}
