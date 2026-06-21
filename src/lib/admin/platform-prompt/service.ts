import { z } from "zod";
import * as repo from "./repository";

const platformPromptSchema = z.object({
  corePrompt: z.string().min(1).max(8000),
});

export const getConfig = repo.getConfig;

export async function updateConfig(raw: unknown) {
  const { corePrompt } = platformPromptSchema.parse(raw);
  return repo.upsertConfig(corePrompt);
}
