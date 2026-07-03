import { prisma } from "@kawaii/db";
import { parseOpeningMessagesWithVariables } from "./parse-example-dialogues";
import { buildFirstMessageVariableContext } from "./variables";
import { resolveConversationPersona } from "../persona/service";
import { seedConversationContext } from "../memory/context-seeder";

export async function createConversation(userId: string, characterId: string, personaId?: string | null) {
  const character = await prisma.character.findUniqueOrThrow({
    where: { id: characterId },
    select: {
      id: true,
      name: true,
      description: true,
      systemPrompt: true,
      rules: true,
      firstMessages: true,
      startingSituation: true,
      worldInformation: true,
      loreEntries: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  const persona = await resolveConversationPersona(personaId, userId);
  const openingMessages = parseOpeningMessagesWithVariables(
    character.firstMessages,
    buildFirstMessageVariableContext(character, persona)
  );

  const conversation = await prisma.$transaction(async (tx) => {
    const created = await tx.conversation.create({
      data: { userId, characterId, personaId: personaId ?? null },
      include: { character: { select: { id: true, name: true } } },
    });

    if (openingMessages.length > 0) {
      await tx.message.createMany({
        data: openingMessages.map((message) => ({
          conversationId: created.id,
          role: message.role,
          content: message.content,
        })),
      });
    }

    return created;
  });

  const openingMessagesText = openingMessages.map((m) => m.content).join("\n\n");

  const personaInput = persona ?? {
    name: "You",
    appearance: "",
    personality: "",
    background: null,
    speakingStyle: null,
    pronouns: null,
  };

  await seedConversationContext({
    conversationId: conversation.id,
    characterId: character.id,
    character: {
      name: character.name,
      description: character.description,
      systemPrompt: character.systemPrompt,
      rules: character.rules,
      startingSituation: character.startingSituation,
      worldInformation: character.worldInformation,
      loreEntries: character.loreEntries,
    },
    persona: personaInput,
    openingMessagesText,
  });

  return conversation;
}

export function getConversationById(id: string) {
  return prisma.conversation.findUnique({
    where: { id },
    include: {
      character: {
        include: {
          loreEntries: { where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
        },
      },
      persona: { select: { id: true, name: true, imageUrl: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
}

export function createMessage(
  conversationId: string,
  role: string,
  content: string,
  extras?: {
    modelUsed?: string;
    tokensUsed?: number;
    costCents?: number;
  }
) {
  return prisma.message.create({
    data: { conversationId, role, content, ...extras },
  });
}

export async function appendToMessage(
  messageId: string,
  conversationId: string,
  additionalContent: string,
  extras?: {
    modelUsed?: string;
    tokensUsed?: number;
    costCents?: number;
  }
) {
  const existing = await prisma.message.findFirst({
    where: { id: messageId, conversationId },
  });
  if (!existing) {
    throw new Error("Message not found");
  }

  return prisma.message.update({
    where: { id: messageId },
    data: {
      content: existing.content + additionalContent,
      modelUsed: extras?.modelUsed ?? existing.modelUsed,
      tokensUsed: (existing.tokensUsed ?? 0) + (extras?.tokensUsed ?? 0),
      costCents: (existing.costCents ?? 0) + (extras?.costCents ?? 0),
    },
  });
}

export function updateConversationModel(conversationId: string, selectedModelId: string) {
  return prisma.conversation.update({
    where: { id: conversationId },
    data: { selectedModelId },
  });
}

export function updateConversationSettings(
  conversationId: string,
  data: {
    title?: string | null;
    customMemory?: string | null;
    customPrompt?: string | null;
    temperature?: number | null;
    maxTokens?: number | null;
    topP?: number | null;
    personaId?: string | null;
  }
) {
  return prisma.conversation.update({
    where: { id: conversationId },
    data,
    select: {
      id: true,
      title: true,
      customMemory: true,
      customPrompt: true,
      temperature: true,
      maxTokens: true,
      topP: true,
      personaId: true,
      selectedModelId: true,
    },
  });
}

export function listConversationsByUser(userId: string) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: {
      character: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, role: true } },
    },
  });
}

export function getRecentConversationsByUser(userId: string, limit = 4) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: limit,
    include: {
      character: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, role: true } },
    },
  });
}

export function deleteConversation(conversationId: string, userId: string) {
  return prisma.conversation.deleteMany({
    where: { id: conversationId, userId },
  });
}
