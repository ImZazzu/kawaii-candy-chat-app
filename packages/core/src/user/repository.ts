import { prisma } from "@kawaii/db";

export function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      age: true,
      nsfwEnabled: true,
      subscriptionTier: true,
      credits: true,
      createdAt: true,
      _count: {
        select: {
          characters: true,
          conversations: true,
        },
      },
    },
  });
}

export function getUserPasswordHash(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { passwordHash: true },
  });
}

export function updateUserProfile(id: string, data: { name: string }) {
  return prisma.user.update({
    where: { id },
    select: { id: true, name: true, email: true },
    data,
  });
}

export function updateUserPassword(id: string, passwordHash: string) {
  return prisma.user.update({
    where: { id },
    data: { passwordHash },
    select: { id: true },
  });
}

export function updateUserContentPreferences(id: string, nsfwEnabled: boolean) {
  return prisma.user.update({
    where: { id },
    data: { nsfwEnabled },
    select: { id: true, age: true, nsfwEnabled: true },
  });
}
