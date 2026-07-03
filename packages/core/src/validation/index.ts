import { z } from "zod";
import { PersonaRequiredError } from "../chat/variables";
import { NsfwCharacterBlockedError } from "../characters/errors";
import { PinnedMemoryStorageLimitError } from "../memory/repository";

export const idParamSchema = z.string().cuid();

export function parseRequestBody<T>(schema: z.ZodSchema<T>, raw: unknown): T {
  return schema.parse(raw);
}

export function handleServiceError(err: unknown): { error: string; status: number; code?: string } {
  if (err instanceof z.ZodError) {
    return { error: err.issues.map((issue: z.ZodIssue) => issue.message).join(", "), status: 400 };
  }

  if (err instanceof PersonaRequiredError) {
    return { error: err.message, status: 403 };
  }

  if (err instanceof NsfwCharacterBlockedError) {
    return { error: err.message, status: 403, code: err.code };
  }

  if (err instanceof PinnedMemoryStorageLimitError) {
    return { error: err.message, status: 403 };
  }

  const message = err instanceof Error ? err.message : "Internal server error";
  if (message.includes("Forbidden")) return { error: message, status: 403 };
  if (message.includes("Unauthorized") || message.includes("not found")) {
    return { error: message, status: 401 };
  }
  if (message.includes("Insufficient credits")) {
    return { error: message, status: 402 };
  }
  if (message.includes("subscription") || message.includes("not available")) {
    return { error: message, status: 403 };
  }
  if (message.includes("already taken") || message.includes("already in use")) {
    return { error: message, status: 409 };
  }
  if (message.includes("personas on your current plan")) {
    return { error: message, status: 403 };
  }
  return { error: message, status: 500 };
}
