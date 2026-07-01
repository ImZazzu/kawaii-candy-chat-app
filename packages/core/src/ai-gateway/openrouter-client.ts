import OpenAI from "openai";
import { InferenceRequest, InferenceResult } from "./types";
import { getCostPerToken } from "./model-router";
import { getDecryptedApiKey } from "../admin/provider-config/service";

export async function getOpenRouterApiKey(): Promise<string> {
  let apiKey = await getDecryptedApiKey("openrouter");
  if (!apiKey) {
    apiKey = process.env.OPENROUTER_API_KEY ?? null;
  }
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }
  return apiKey;
}

async function getClient(): Promise<OpenAI> {
  const apiKey = await getOpenRouterApiKey();
  return new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
  });
}

export async function* streamCompletion(
  modelId: string,
  request: InferenceRequest
): AsyncGenerator<string, InferenceResult> {
  const client = await getClient();

  const stream = await client.chat.completions.create({
    model: modelId,
    messages: request.messages,
    stream: true,
    temperature: request.temperature,
    max_tokens: request.max_tokens,
    top_p: request.top_p,
  });

  let content = "";
  let tokensUsed = 0;

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? "";
    if (delta) {
      content += delta;
      tokensUsed += 1;
      yield delta;
    }
  }

  const costCents = Math.ceil(tokensUsed * getCostPerToken(modelId) * 100);
  return { content, modelUsed: modelId, tokensUsed, costCents };
}

export async function completeChat(
  modelId: string,
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  options?: { temperature?: number; max_tokens?: number }
): Promise<string> {
  const client = await getClient();
  const response = await client.chat.completions.create({
    model: modelId,
    messages,
    temperature: options?.temperature ?? 0.2,
    max_tokens: options?.max_tokens ?? 2048,
  });
  return response.choices[0]?.message?.content?.trim() ?? "";
}

export async function createEmbedding(
  modelId: string,
  input: string
): Promise<number[] | null> {
  try {
    const client = await getClient();
    const response = await client.embeddings.create({
      model: modelId,
      input,
    });
    return response.data[0]?.embedding ?? null;
  } catch {
    return null;
  }
}
