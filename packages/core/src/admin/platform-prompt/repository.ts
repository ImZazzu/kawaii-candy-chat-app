import { prisma } from "@kawaii/db";
import {
  DEFAULT_PLATFORM_CORE_PROMPT,
  DEFAULT_SFW_GUARDRAIL_PROMPT,
} from "../../chat/platform-prompt";

const CONFIG_ID = "default";

export async function getConfig() {
  const config = await prisma.platformPromptConfig.findUnique({
    where: { id: CONFIG_ID },
  });
  return {
    corePrompt: config?.corePrompt ?? DEFAULT_PLATFORM_CORE_PROMPT,
    sfwGuardrailPrompt: config?.sfwGuardrailPrompt ?? DEFAULT_SFW_GUARDRAIL_PROMPT,
    updatedAt: config?.updatedAt ?? null,
    isDefault: !config,
    isSfwDefault: !config?.sfwGuardrailPrompt,
  };
}

export function upsertConfig(data: { corePrompt: string; sfwGuardrailPrompt: string }) {
  return prisma.platformPromptConfig.upsert({
    where: { id: CONFIG_ID },
    create: {
      id: CONFIG_ID,
      corePrompt: data.corePrompt,
      sfwGuardrailPrompt: data.sfwGuardrailPrompt,
    },
    update: {
      corePrompt: data.corePrompt,
      sfwGuardrailPrompt: data.sfwGuardrailPrompt,
    },
  });
}
