import type { AiModel } from "@prisma/client";
import {
  clearOpenRouterModelsCache,
  fetchOpenRouterContextLength,
} from "../../ai-gateway/openrouter-models";
import {
  DEFAULT_MODEL_CONTEXT_WINDOW,
  resolveModelContextWindowTokens,
} from "../../subscriptions/plan-memory-core";
import * as repo from "./repository";

export async function resolveContextWindowFromOpenRouter(
  openRouterId: string
): Promise<number | null> {
  return fetchOpenRouterContextLength(openRouterId);
}

export async function ensureModelContextWindow(model: AiModel): Promise<number> {
  if (model.modelKind !== "chat") {
    return DEFAULT_MODEL_CONTEXT_WINDOW;
  }

  if (model.contextWindowTokens && model.contextWindowTokens > 0) {
    return resolveModelContextWindowTokens(model.contextWindowTokens);
  }

  try {
    const fromOpenRouter = await fetchOpenRouterContextLength(model.openRouterId);
    if (fromOpenRouter) {
      await repo.updateModel(model.id, { contextWindowTokens: fromOpenRouter });
      return fromOpenRouter;
    }
  } catch {
    // Fall back to default when OpenRouter is unreachable.
  }

  return DEFAULT_MODEL_CONTEXT_WINDOW;
}

export async function syncModelContextWindow(modelId: string) {
  const model = await repo.getModelById(modelId);
  if (!model) {
    throw new Error("Model not found");
  }
  if (model.modelKind !== "chat") {
    return model;
  }

  const contextWindowTokens = await fetchOpenRouterContextLength(model.openRouterId);
  if (!contextWindowTokens) {
    throw new Error(`No context window found on OpenRouter for ${model.openRouterId}`);
  }

  return repo.updateModel(model.id, { contextWindowTokens });
}

export interface SyncAllContextWindowsResult {
  updated: number;
  skipped: number;
  failed: { openRouterId: string; error: string }[];
}

export async function syncAllChatModelContextWindows(): Promise<SyncAllContextWindowsResult> {
  clearOpenRouterModelsCache();

  const models = await repo.listAllModels();
  const chatModels = models.filter((model) => model.modelKind === "chat");

  const result: SyncAllContextWindowsResult = {
    updated: 0,
    skipped: 0,
    failed: [],
  };

  for (const model of chatModels) {
    try {
      const contextWindowTokens = await fetchOpenRouterContextLength(model.openRouterId);
      if (!contextWindowTokens) {
        result.skipped += 1;
        continue;
      }

      if (model.contextWindowTokens === contextWindowTokens) {
        result.skipped += 1;
        continue;
      }

      await repo.updateModel(model.id, { contextWindowTokens });
      result.updated += 1;
    } catch (err) {
      result.failed.push({
        openRouterId: model.openRouterId,
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }

  return result;
}
