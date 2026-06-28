import { test, expect, vi, beforeEach } from "vitest";

const { findMany } = vi.hoisted(() => ({
  findMany: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    botLike: {
      findMany,
    },
  },
}));

import { getLikedBotIdsForUser } from "@/lib/bot/likes/repository";

beforeEach(() => {
  findMany.mockReset();
});

test("getLikedBotIdsForUser returns empty set for no bot ids", async () => {
  const result = await getLikedBotIdsForUser("user-1", []);
  expect(result).toEqual(new Set());
  expect(findMany).not.toHaveBeenCalled();
});

test("getLikedBotIdsForUser returns liked bot ids", async () => {
  findMany.mockResolvedValue([{ botId: "bot-1" }, { botId: "bot-3" }]);

  const result = await getLikedBotIdsForUser("user-1", ["bot-1", "bot-2", "bot-3"]);

  expect(findMany).toHaveBeenCalledWith({
    where: { userId: "user-1", botId: { in: ["bot-1", "bot-2", "bot-3"] } },
    select: { botId: true },
  });
  expect(result).toEqual(new Set(["bot-1", "bot-3"]));
});
