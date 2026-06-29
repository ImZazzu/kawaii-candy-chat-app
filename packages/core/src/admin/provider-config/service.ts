import { z } from "zod";
import * as repo from "./repository";

const providerConfigSchema = z.object({
  apiKey: z.string().min(1),
  baseUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

export interface ProviderConfigSummary {
  provider: string;
  displayName: string;
  baseUrl: string;
  isActive: boolean;
  hasApiKey: boolean;
  updatedAt: string;
}

function formatProviderName(provider: string): string {
  if (provider === "openrouter") return "OpenRouter";
  return provider.charAt(0).toUpperCase() + provider.slice(1);
}

function toProviderSummary(config: {
  provider: string;
  baseUrl: string;
  isActive: boolean;
  updatedAt: Date;
  apiKey: string;
}): ProviderConfigSummary {
  return {
    provider: config.provider,
    displayName: formatProviderName(config.provider),
    baseUrl: config.baseUrl,
    isActive: config.isActive,
    hasApiKey: config.apiKey.length > 0,
    updatedAt: config.updatedAt.toISOString(),
  };
}

export const getDecryptedApiKey = repo.getDecryptedApiKey;

export async function listProviderConfigSummaries(): Promise<ProviderConfigSummary[]> {
  const configs = await repo.listProviderConfigs();
  return configs.map(toProviderSummary);
}

export async function upsertProviderConfig(provider: string, raw: unknown) {
  const data = providerConfigSchema.parse(raw);
  return repo.upsertProviderConfig(provider, data);
}

export async function deleteProviderConfig(provider: string) {
  return repo.deleteProviderConfig(provider);
}
