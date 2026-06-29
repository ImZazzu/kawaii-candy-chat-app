import { prisma } from "@kawaii/db";
import { normalizeEmail } from "./email";
import { normalizeHandle, parseProfileHandleParam } from "./handle";

export async function getUserByEmail(email: string) {
  const normalized = normalizeEmail(email);
  return prisma.user.findFirst({
    where: { email: { equals: normalized, mode: "insensitive" } },
    select: { id: true, email: true },
  });
}

export async function isEmailAvailable(email: string): Promise<boolean> {
  const existing = await getUserByEmail(email);
  return !existing;
}

export async function getUserHandleById(userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { handle: true },
  });
  return user?.handle ?? null;
}

export async function getUserByHandle(handleParam: string) {
  const handle = parseProfileHandleParam(handleParam);
  return prisma.user.findUnique({
    where: { handle },
    select: {
      id: true,
      name: true,
      handle: true,
      createdAt: true,
      _count: {
        select: {
          characters: { where: { visibility: "public" } },
        },
      },
    },
  });
}

export async function isHandleAvailable(handle: string, excludeUserId?: string): Promise<boolean> {
  const normalized = normalizeHandle(handle);
  const existing = await prisma.user.findUnique({
    where: { handle: normalized },
    select: { id: true },
  });
  if (!existing) return true;
  if (excludeUserId && existing.id === excludeUserId) return true;
  return false;
}

export async function isDisplayNameAvailable(
  name: string,
  excludeUserId?: string
): Promise<boolean> {
  const trimmed = name.trim();
  if (!trimmed) return false;

  const existing = await prisma.user.findFirst({
    where: {
      name: { equals: trimmed, mode: "insensitive" },
      ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
    },
    select: { id: true },
  });

  return !existing;
}

export async function getPublicCharactersByCreator(creatorId: string) {
  return prisma.character.findMany({
    where: { creatorId, visibility: "public" },
    orderBy: { createdAt: "desc" },
    include: {
      creator: { select: { id: true, name: true, handle: true } },
      _count: { select: { likes: true, conversations: true, comments: true } },
    },
  });
}
