import { z } from "zod";

export const createConversationSchema = z.object({
  characterId: z.string().cuid(),
});

export const sendMessageSchema = z
  .object({
    action: z.enum(["send", "continue"]).default("send"),
    content: z.string().max(4000).optional(),
    modelId: z.string().min(1).max(200).optional(),
    targetMessageId: z.string().cuid().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action === "send") {
      if (!data.content?.trim()) {
        ctx.addIssue({ code: "custom", message: "Message content is required", path: ["content"] });
      }
    }
  });

export const updateConversationSettingsSchema = z.object({
  title: z.string().trim().max(100).nullable().optional(),
  customMemory: z.string().max(5000).nullable().optional(),
  customPrompt: z.string().max(4000).nullable().optional(),
  temperature: z.number().min(0).max(2).nullable().optional(),
  maxTokens: z.number().int().min(256).max(4096).nullable().optional(),
  topP: z.number().min(0).max(1).nullable().optional(),
  personaId: z.string().cuid().nullable().optional(),
});
