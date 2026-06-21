import { z } from "zod";

export const createConversationSchema = z.object({
  botId: z.string().cuid(),
});

export const sendMessageSchema = z.object({
  content: z.string().min(1).max(4000),
  modelId: z.string().min(1).max(200).optional(),
});
