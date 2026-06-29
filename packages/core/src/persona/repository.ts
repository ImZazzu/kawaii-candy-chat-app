import { prisma } from "@kawaii/db";
import type { CreatePersonaInput, UpdatePersonaInput } from "./schema";

export function listPersonasByUser(userId: string) {
  return prisma.userPersona.findMany({
    where: { userId },
    orderBy: [{ updatedAt: "desc" }],
  });
}

export function countPersonasByUser(userId: string) {
  return prisma.userPersona.count({ where: { userId } });
}

export function getPersonaById(id: string) {
  return prisma.userPersona.findUnique({ where: { id } });
}

export function getPersonaByIdForUser(id: string, userId: string) {
  return prisma.userPersona.findFirst({ where: { id, userId } });
}

export function createPersona(userId: string, data: CreatePersonaInput) {
  return prisma.userPersona.create({
    data: { userId, ...data },
  });
}

export function updatePersona(id: string, userId: string, data: UpdatePersonaInput) {
  return prisma.userPersona.updateMany({
    where: { id, userId },
    data,
  });
}

export function deletePersona(id: string, userId: string) {
  return prisma.userPersona.deleteMany({ where: { id, userId } });
}

export function getUserDefaultPersonaId(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { defaultPersonaId: true },
  });
}

export function setUserDefaultPersonaId(userId: string, personaId: string | null) {
  return prisma.user.update({
    where: { id: userId },
    data: { defaultPersonaId: personaId },
    select: { defaultPersonaId: true },
  });
}
