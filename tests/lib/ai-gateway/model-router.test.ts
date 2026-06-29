import { test, expect } from "vitest";
import { getCostPerToken } from "@kawaii/core/ai-gateway/model-router";

test("getCostPerToken returns higher cost for claude models", () => {
  expect(getCostPerToken("anthropic/claude-3.5-sonnet")).toBeGreaterThan(
    getCostPerToken("openai/gpt-4o-mini")
  );
});

test("getCostPerToken returns higher cost for gpt-4o", () => {
  expect(getCostPerToken("openai/gpt-4o")).toBeGreaterThan(getCostPerToken("openai/gpt-4o-mini"));
});
