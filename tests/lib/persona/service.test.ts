import { test, expect, vi, beforeEach } from "vitest";
import { PersonaLimitError, duplicatePersona, createPersona } from "@kawaii/core/persona/service";
import { getMaxPersonasForTier } from "@kawaii/core/persona/limits";

vi.mock("@kawaii/core/persona/repository", () => ({
  listPersonasByUser: vi.fn(),
  countPersonasByUser: vi.fn(),
  getPersonaByIdForUser: vi.fn(),
  createPersona: vi.fn(),
  updatePersona: vi.fn(),
  deletePersona: vi.fn(),
  getUserDefaultPersonaId: vi.fn(),
  setUserDefaultPersonaId: vi.fn(),
}));

vi.mock("@kawaii/core/subscriptions/plans", () => ({
  normalizeUserTier: vi.fn(async (tier: string) => tier),
}));

vi.mock("@kawaii/db", () => ({
  prisma: {
    user: {
      findUniqueOrThrow: vi.fn(),
    },
  },
}));

import * as repo from "@kawaii/core/persona/repository";
import { normalizeUserTier } from "@kawaii/core/subscriptions/plans";
import { prisma } from "@kawaii/db";

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(normalizeUserTier).mockImplementation(async (tier: string) => tier);
});

test("getMaxPersonasForTier returns lower limit for free tier", () => {
  expect(getMaxPersonasForTier("free")).toBe(5);
  expect(getMaxPersonasForTier("pro")).toBe(25);
});

test("createPersona throws when tier limit reached", async () => {
  vi.mocked(prisma.user.findUniqueOrThrow).mockResolvedValue({
    subscriptionTier: "free",
  } as never);
  vi.mocked(repo.countPersonasByUser).mockResolvedValue(5);

  await expect(
    createPersona("user-1", {
      name: "Kai",
      appearance: "Tall",
      personality: "Brave",
    })
  ).rejects.toBeInstanceOf(PersonaLimitError);
});

test("duplicatePersona appends copy suffix to name", async () => {
  vi.mocked(prisma.user.findUniqueOrThrow).mockResolvedValue({
    subscriptionTier: "pro",
  } as never);
  vi.mocked(repo.getPersonaByIdForUser).mockResolvedValue({
    id: "p1",
    userId: "user-1",
    name: "Kai",
    appearance: "Tall",
    personality: "Brave",
    background: null,
    speakingStyle: null,
    pronouns: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  vi.mocked(repo.countPersonasByUser).mockResolvedValue(1);
  vi.mocked(repo.createPersona).mockResolvedValue({
    id: "p2",
    name: "Kai (copy)",
  } as never);

  const result = await duplicatePersona("p1", "user-1");

  expect(repo.createPersona).toHaveBeenCalledWith("user-1", {
    name: "Kai (copy)",
    appearance: "Tall",
    personality: "Brave",
    background: undefined,
    speakingStyle: undefined,
  });
  expect(result.name).toBe("Kai (copy)");
});
