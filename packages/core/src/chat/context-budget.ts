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
  "Your custom memory and settings exceed your plan's context limit. Shorten custom memory in chat settings or upgrade your plan.";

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
  input: Omit<ContextBudgetInput, "history" | "effectiveBudget"> & { examples: InferenceMessage[] }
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
    estimateMessageTokens({ role: "user", content: input.userMessage }) +
    input.responseReserveTokens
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

  // Stage 1: trim history to remaining budget
  const initialReserved = reservedTotal();
  const historyBudget = input.effectiveBudget - initialReserved;
  if (historyBudget > 0) {
    history = trimHistoryToTokenBudget(history, historyBudget);
    return {
      history,
      userPersona,
      customMemory,
      customPrompt,
      memoryPrompt,
      examples,
      degradationStage: 1,
    };
  }

  // Stage 2: no room for history — drop it entirely
  history = [];
  if (reservedTotal() <= input.effectiveBudget) {
    return {
      history,
      userPersona,
      customMemory,
      customPrompt,
      memoryPrompt,
      examples,
      degradationStage: 2,
    };
  }

  // Stage 2b: degrade structured memory sections
  let overflow = reservedTotal() - input.effectiveBudget;
  if (overflow > 0 && memoryPrompt) {
    const memoryTokens = estimateAllocatedMemoryTokens(memoryPrompt);
    const { allocated, remainingOverflow } = degradeMemoryPrompt(memoryPrompt, overflow);
    memoryPrompt = allocated;
    overflow = remainingOverflow;
    if (memoryTokens > 0 && overflow > 0) {
      overflow = reservedTotal() - input.effectiveBudget;
    }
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
    };
  }

  // Stage 3: truncate custom fields from end
  overflow = reservedTotal() - input.effectiveBudget;

  if (customPrompt?.trim()) {
    const promptTokens = estimateTokens(customPrompt);
    const keepBudget = Math.max(0, promptTokens - overflow);
    customPrompt = truncateTextToTokenBudget(customPrompt, keepBudget) || null;
    overflow = reservedTotal() - input.effectiveBudget;
  }

  if (overflow > 0 && customMemory?.trim()) {
    const memoryTokens = estimateTokens(customMemory);
    const keepBudget = Math.max(0, memoryTokens - overflow);
    customMemory = truncateTextToTokenBudget(customMemory, keepBudget) || null;
    overflow = reservedTotal() - input.effectiveBudget;
  }

  if (overflow > 0 && userPersona) {
    userPersona = truncatePersonaForBudget(userPersona, overflow, estimateTokens);
    syncVariableContext();
    examples = parseExampleDialoguesWithVariables(input.character.exampleDialogues, variableContext);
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
    };
  }

  // Stage 4: trim example dialogues oldest-first
  while (examples.length > 0 && reservedTotal() > input.effectiveBudget) {
    examples = examples.slice(2);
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
    };
  }

  throw new ContextBudgetExceededError();
}
