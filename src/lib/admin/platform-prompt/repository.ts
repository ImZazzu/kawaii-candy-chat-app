import { prisma } from "@/lib/db";
import { DEFAULT_PLATFORM_CORE_PROMPT } from "@/lib/chat/platform-prompt";

const CONFIG_ID = "default";

export async function getConfig() {
  const config = await prisma.platformPromptConfig.findUnique({
    where: { id: CONFIG_ID },
  });
  return {
    corePrompt: config?.corePrompt ?? DEFAULT_PLATFORM_CORE_PROMPT,
    updatedAt: config?.updatedAt ?? null,
    isDefault: !config,
  };
}

export function upsertConfig(corePrompt: string) {
  return prisma.platformPromptConfig.upsert({
    where: { id: CONFIG_ID },
    create: { id: CONFIG_ID, corePrompt },
    update: { corePrompt },
  });
}
