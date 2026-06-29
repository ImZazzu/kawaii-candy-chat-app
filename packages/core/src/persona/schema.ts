import { z } from "zod";

export const PERSONA_NAME_MAX = 50;
export const PERSONA_APPEARANCE_MAX = 1500;
export const PERSONA_PERSONALITY_MAX = 1500;
export const PERSONA_BACKGROUND_MAX = 1500;
export const PERSONA_SPEAKING_STYLE_MAX = 500;
export const PERSONA_PRONOUNS_MAX = 30;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

export const createPersonaSchema = z.object({
  name: z.string().trim().min(1).max(PERSONA_NAME_MAX),
  appearance: z.string().trim().min(1).max(PERSONA_APPEARANCE_MAX),
  personality: z.string().trim().min(1).max(PERSONA_PERSONALITY_MAX),
  background: optionalText(PERSONA_BACKGROUND_MAX),
  speakingStyle: optionalText(PERSONA_SPEAKING_STYLE_MAX),
  pronouns: optionalText(PERSONA_PRONOUNS_MAX),
});

export const updatePersonaSchema = createPersonaSchema.partial();

export const setDefaultPersonaSchema = z.object({
  personaId: z.string().cuid().nullable(),
});

export type CreatePersonaInput = z.infer<typeof createPersonaSchema>;
export type UpdatePersonaInput = z.infer<typeof updatePersonaSchema>;
