import { MAX_CONTEXT_TOKENS_CAP } from "../chat/token-estimator";
import { getOpenRouterApiKey } from "./openrouter-client";

const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models";
const CACHE_TTL_MS = 5 * 60 * 1000;

interface OpenRouterModelRecord {
  id: string;
  context_length: number | null;
  name?: string;
}

interface OpenRouterModelsResponse {
  data?: OpenRouterModelRecord[];
}

let catalogCache: { expiresAt: number; byId: Map<string, OpenRouterModelRecord> } | null = null;

export function clearOpenRouterModelsCache(): void {
  catalogCache = null;
}

async function loadOpenRouterModelsCatalog(): Promise<Map<string, OpenRouterModelRecord>> {
  if (catalogCache && Date.now() < catalogCache.expiresAt) {
    return catalogCache.byId;
  }

  const headers: HeadersInit = {};
  try {
    const apiKey = await getOpenRouterApiKey();
    headers.Authorization = `Bearer ${apiKey}`;
  } catch {
    // Public catalog endpoint works without a key; auth is optional.
  }

  const response = await fetch(OPENROUTER_MODELS_URL, { headers });
  if (!response.ok) {
    throw new Error(`OpenRouter models API failed (${response.status})`);
  }

  const payload = (await response.json()) as OpenRouterModelsResponse;
  const records = payload.data ?? [];
  const byId = new Map(records.map((record) => [record.id, record]));

  catalogCache = {
    expiresAt: Date.now() + CACHE_TTL_MS,
    byId,
  };

  return byId;
}

export async function fetchOpenRouterContextLength(openRouterId: string): Promise<number | null> {
  const catalog = await loadOpenRouterModelsCatalog();
  const record = catalog.get(openRouterId);
  if (!record?.context_length || record.context_length <= 0) {
    return null;
  }

  return Math.min(record.context_length, MAX_CONTEXT_TOKENS_CAP);
}

export async function fetchOpenRouterDisplayName(openRouterId: string): Promise<string | null> {
  const catalog = await loadOpenRouterModelsCatalog();
  const name = catalog.get(openRouterId)?.name?.trim();
  return name || null;
}
