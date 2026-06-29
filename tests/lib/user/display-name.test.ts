import { test, expect, vi, beforeEach } from "vitest";

const { mockUserFindFirst } = vi.hoisted(() => ({
  mockUserFindFirst: vi.fn(),
}));

vi.mock("@kawaii/db", () => ({
  prisma: {
    user: {
      findFirst: mockUserFindFirst,
    },
  },
}));

import { isDisplayNameAvailable } from "@kawaii/core/user/profile";
import { updateProfile } from "@kawaii/core/user/service";

beforeEach(() => {
  vi.clearAllMocks();
});

test("isDisplayNameAvailable returns true when no matching name exists", async () => {
  mockUserFindFirst.mockResolvedValue(null);
  await expect(isDisplayNameAvailable("Alice")).resolves.toBe(true);
});

test("isDisplayNameAvailable returns false when another user has the same name", async () => {
  mockUserFindFirst.mockResolvedValue({ id: "other-user" });
  await expect(isDisplayNameAvailable("Alice")).resolves.toBe(false);
});

test("isDisplayNameAvailable ignores the excluded user", async () => {
  mockUserFindFirst.mockResolvedValue(null);
  await expect(isDisplayNameAvailable("Alice", "user-1")).resolves.toBe(true);
  expect(mockUserFindFirst).toHaveBeenCalledWith({
    where: {
      name: { equals: "Alice", mode: "insensitive" },
      id: { not: "user-1" },
    },
    select: { id: true },
  });
});

test("updateProfile rejects duplicate display names", async () => {
  mockUserFindFirst.mockResolvedValue({ id: "other-user" });
  await expect(updateProfile("user-1", { name: "Alice" })).rejects.toThrow(
    "This display name is already taken"
  );
});
