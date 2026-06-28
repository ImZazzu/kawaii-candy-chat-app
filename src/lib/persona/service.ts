import { prisma } from "@/lib/db";
import { normalizeUserTier } from "@/lib/subscriptions/plans";
import {
  createPersonaSchema,
  PERSONA_NAME_MAX,
  setDefaultPersonaSchema,
  updatePersonaSchema,
  type CreatePersonaInput,
} from "./schema";
import { getMaxPersonasForTier } from "./limits";
import * as repo from "./repository";
import type { UserPersonaPromptInput } from "./prompt";

export class PersonaLimitError extends Error {
  readonly code = "PERSONA_LIMIT_REACHED" as const;

  constructor(max: number) {
    super(`You can create up to ${max} personas on your current plan. Upgrade to create more.`);
    this.name = "PersonaLimitError";
  }
}

export async function listPersonas(userId: string) {
  const [personas, user] = await Promise.all([
    repo.listPersonasByUser(userId),
    repo.getUserDefaultPersonaId(userId),
  ]);

  return {
    personas,
    defaultPersonaId: user?.defaultPersonaId ?? null,
  };
}

export async function getOwnedPersona(personaId: string, userId: string) {
  const persona = await repo.getPersonaByIdForUser(personaId, userId);
  if (!persona) {
    throw new Error("Persona not found");
  }

  return persona;
}

export async function createPersona(userId: string, raw: unknown) {
  const data = createPersonaSchema.parse(raw);
  const tier = await getUserTier(userId);
  const max = getMaxPersonasForTier(tier);
  const count = await repo.countPersonasByUser(userId);

  if (count >= max) {
    throw new PersonaLimitError(max);
  }

  return repo.createPersona(userId, data);
}

export async function updateOwnedPersona(personaId: string, userId: string, raw: unknown) {
  const data = updatePersonaSchema.parse(raw);
  const result = await repo.updatePersona(personaId, userId, data);

  if (result.count === 0) {
    throw new Error("Persona not found");
  }

  return getOwnedPersona(personaId, userId);
}

export async function deleteOwnedPersona(personaId: string, userId: string) {
  const result = await repo.deletePersona(personaId, userId);
  if (result.count === 0) {
    throw new Error("Persona not found");
  }
}

export async function setDefaultPersona(userId: string, raw: unknown) {
  const { personaId } = setDefaultPersonaSchema.parse(raw);

  if (personaId) {
    const persona = await repo.getPersonaByIdForUser(personaId, userId);
    if (!persona) {
      throw new Error("Persona not found");
    }
  }

  return repo.setUserDefaultPersonaId(userId, personaId);
}

export async function duplicatePersona(personaId: string, userId: string) {
  const source = await getOwnedPersona(personaId, userId);
  const copySuffix = " (copy)";
  const copyName = `${source.name.slice(0, PERSONA_NAME_MAX - copySuffix.length)}${copySuffix}`;

  const payload: CreatePersonaInput = {
    name: copyName,
    appearance: source.appearance,
    personality: source.personality,
    background: source.background ?? undefined,
    speakingStyle: source.speakingStyle ?? undefined,
    pronouns: source.pronouns ?? undefined,
  };

  return createPersona(userId, payload);
}

export async function resolveConversationPersona(
  personaId: string | null | undefined,
  userId: string
): Promise<UserPersonaPromptInput | null> {
  if (!personaId) {
    return null;
  }

  const persona = await repo.getPersonaByIdForUser(personaId, userId);
  if (!persona) {
    return null;
  }

  return {
    name: persona.name,
    appearance: persona.appearance,
    personality: persona.personality,
    background: persona.background,
    speakingStyle: persona.speakingStyle,
    pronouns: persona.pronouns,
  };
}

export async function assertPersonaOwnedByUser(personaId: string, userId: string) {
  const persona = await repo.getPersonaByIdForUser(personaId, userId);
  if (!persona) {
    throw new Error("Persona not found");
  }

  return persona;
}

async function getUserTier(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { subscriptionTier: true },
  });

  return normalizeUserTier(user.subscriptionTier);
}
