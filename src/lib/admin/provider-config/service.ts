import { z } from "zod";
import * as repo from "./repository";

const providerConfigSchema = z.object({
  apiKey: z.string().min(1),
  baseUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

export const getDecryptedApiKey = repo.getDecryptedApiKey;

export async function upsertProviderConfig(provider: string, raw: unknown) {
  const data = providerConfigSchema.parse(raw);
  return repo.upsertProviderConfig(provider, data);
}
