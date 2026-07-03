import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  clearOpenRouterModelsCache,
  fetchOpenRouterContextLength,
} from "@kawaii/core/ai-gateway/openrouter-models";

const mockFetch = vi.fn();

beforeEach(() => {
  clearOpenRouterModelsCache();
  vi.stubGlobal("fetch", mockFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("fetchOpenRouterContextLength returns context_length for a model id", async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      data: [
        { id: "x-ai/grok-4.3", context_length: 1_000_000, name: "Grok 4.3" },
        { id: "openai/gpt-4o-mini", context_length: 128_000, name: "GPT-4o Mini" },
      ],
    }),
  });

  await expect(fetchOpenRouterContextLength("x-ai/grok-4.3")).resolves.toBe(500_000);
  expect(mockFetch).toHaveBeenCalledTimes(1);

  await expect(fetchOpenRouterContextLength("openai/gpt-4o-mini")).resolves.toBe(128_000);
  expect(mockFetch).toHaveBeenCalledTimes(1);
});

test("fetchOpenRouterContextLength returns null for unknown models", async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      data: [{ id: "x-ai/grok-4.3", context_length: 1_000_000 }],
    }),
  });

  await expect(fetchOpenRouterContextLength("missing/model")).resolves.toBeNull();
});
