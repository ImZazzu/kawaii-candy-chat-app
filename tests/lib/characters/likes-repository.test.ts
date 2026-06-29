import { test, expect, vi, beforeEach } from "vitest";

const { findMany } = vi.hoisted(() => ({
  findMany: vi.fn(),
}));

vi.mock("@kawaii/db", () => ({
  prisma: {
    characterLike: {
      findMany,
    },
  },
}));

import { getLikedCharacterIdsForUser } from "@kawaii/core/characters/likes/repository";

beforeEach(() => {
  findMany.mockReset();
});

test("getLikedCharacterIdsForUser returns empty set for no bot ids", async () => {
  const result = await getLikedCharacterIdsForUser("user-1", []);
  expect(result).toEqual(new Set());
  expect(findMany).not.toHaveBeenCalled();
});

test("getLikedCharacterIdsForUser returns liked bot ids", async () => {
  findMany.mockResolvedValue([{ characterId: "bot-1" }, { characterId: "bot-3" }]);

  const result = await getLikedCharacterIdsForUser("user-1", ["bot-1", "bot-2", "bot-3"]);

  expect(findMany).toHaveBeenCalledWith({
    where: { userId: "user-1", characterId: { in: ["bot-1", "bot-2", "bot-3"] } },
    select: { characterId: true },
  });
  expect(result).toEqual(new Set(["bot-1", "bot-3"]));
});
